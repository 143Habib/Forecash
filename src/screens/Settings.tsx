import { cashNow } from '../live';
import { useContext, createContext, useEffect, useState, type ReactNode } from 'react';
import { canGetApp, openGetApp } from '../components/GetApp';
import { Stamp } from '../components/Memo';
import { Action, Figure, Row, SectionHead, Seg, useWide } from '../components/Kit';
import { Ico, Sample, SettingRow, Switch, digits, latin, useFlash, type Bi } from '../components/FxBits';
import { RESERVE, business } from '../data';
import { taka, useLang } from '../i18n';

/* Settings for the sample workspace. Every control works on this screen only; nothing is saved to a server. */

type Role = 'owner' | 'bookkeeper' | 'approver' | 'viewer';
const ROLES: Record<Role, { label: Bi; can: Bi }> = {
  owner: { label: { en: 'Owner', bn: 'মালিক' }, can: { en: 'Everything', bn: 'সব কিছু' } },
  bookkeeper: { label: { en: 'Bookkeeper', bn: 'হিসাবরক্ষক' }, can: { en: 'Adds and fixes records', bn: 'হিসাব যোগ ও ঠিক করেন' } },
  approver: { label: { en: 'Approver', bn: 'অনুমোদনকারী' }, can: { en: 'Approves payments', bn: 'পেমেন্ট অনুমোদন দেন' } },
  viewer: { label: { en: 'Viewer', bn: 'শুধু দেখবেন' }, can: { en: 'Only looks', bn: 'শুধু দেখেন' } },
};
type Member = { id: string; name: string; nameBn: string; role: Role; you?: boolean };

const SECTIONS: { id: string; icon: string; label: Bi }[] = [
  { id: 'profile', icon: 'shop', label: { en: 'Business', bn: 'ব্যবসা' } },
  { id: 'team', icon: 'users', label: { en: 'Team', bn: 'দল' } },
  { id: 'currency', icon: 'coins', label: { en: 'Currency', bn: 'মুদ্রা' } },
  { id: 'security', icon: 'lock', label: { en: 'Security', bn: 'নিরাপত্তা' } },
  { id: 'privacy', icon: 'eye', label: { en: 'Privacy', bn: 'গোপনীয়তা' } },
  { id: 'data', icon: 'download', label: { en: 'Data', bn: 'তথ্য' } },
  { id: 'connections', icon: 'link', label: { en: 'Connections', bn: 'সংযোগ' } },
  { id: 'notifications', icon: 'bell', label: { en: 'Notifications', bn: 'নোটিফিকেশন' } },
];

const CODES = ['7Q2K-91XD', 'M4TR-06HP', 'Z8VC-3L2N', 'B5QW-77FE', 'H1JD-K94S', 'R6PX-2YMA', 'U3NG-58CT', 'W9EL-0DZB'];

/** 21:00 as people say it: 9 pm, or রাত ৯টা. */
function clock(t: string, bn: boolean): string {
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h)) return '—';
  const h12 = h % 12 || 12, mm = m ? `:${String(m).padStart(2, '0')}` : '';
  if (!bn) return `${h12}${mm} ${h < 12 ? 'am' : 'pm'}`;
  return `${h < 4 || h >= 20 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : 'সন্ধ্যা'} ${digits(`${h12}${mm}`, true)}${m ? '' : 'টা'}`;
}

const Open = createContext<{ id: string | null; set: (id: string | null) => void }>({ id: 'profile', set: () => {} });

// Wide screens show the list on the left and one section beside it; phones open the section in place.
function Section({ id, icon, title, children }: { id: string; icon: string; title: string; children: ReactNode }) {
  const { id: openId, set } = useContext(Open);
  const wide = useWide();
  const open = openId === id;
  if (wide && !open) return null;
  return (
    <section className={`set-sec${open ? ' open' : ''}`} id={`fx-s-${id}`} aria-labelledby={`fx-s-${id}-h`}>
      {wide ? <SectionHead id={`fx-s-${id}-h`} title={title} />
        : <h2 id={`fx-s-${id}-h`}><button aria-expanded={open} onClick={() => set(open ? null : id)}><span className="row-ic"><Ico name={icon} size={20} /></span><span>{title}</span><Ico name="chevron" size={18} /></button></h2>}
      {open && <div className="set-body">{children}</div>}
    </section>
  );
}

export function Settings() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  const pick = (b: Bi) => (bn ? b.bn : b.en);
  const [flash, show] = useFlash();

  // business profile
  const [typedName, setName] = useState<string | null>(null), name = typedName ?? (bn ? business.nameBn : business.name);
  const [typedCity, setCity] = useState<string | null>(null), city = typedCity ?? (bn ? business.cityBn : business.city);
  const [reserve, setReserve] = useState(String(RESERVE));
  const reserveNum = Number(reserve) || 0;

  // team
  const [team, setTeam] = useState<Member[]>([
    { id: 'u1', name: 'Rahim', nameBn: 'রহিম', role: 'owner', you: true },
    { id: 'u2', name: 'Salma Akter', nameBn: 'সালমা আক্তার', role: 'approver' },
    { id: 'u3', name: 'Jamal Hossain', nameBn: 'জামাল হোসেন', role: 'viewer' },
  ]);
  const [inviteRole, setInviteRole] = useState<Exclude<Role, 'owner'>>('bookkeeper');
  const [invite, setInvite] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  // currency
  const [usd, setUsd] = useState(false);
  const [rate, setRate] = useState('122');
  const rateNum = Number(rate) || 0;
  const usdText = (tk: number) => (rateNum > 0 ? `≈ $${digits(Math.round(tk / rateNum).toLocaleString('en-US'), bn)}` : '');

  // security
  const [twoStep, setTwoStep] = useState(true);
  const [phones, setPhones] = useState([
    { id: 'p1', name: { en: 'This phone · Android', bn: 'এই ফোন · অ্যান্ড্রয়েড' }, where: { en: 'Cumilla · now', bn: 'কুমিল্লা · এখন' }, here: true },
    { id: 'p2', name: { en: 'Samsung Galaxy A14', bn: 'স্যামসাং গ্যালাক্সি A14' }, where: { en: 'Dhaka · 2 days ago', bn: 'ঢাকা · ২ দিন আগে' }, here: false },
    { id: 'p3', name: { en: 'Shop laptop · Chrome', bn: 'দোকানের ল্যাপটপ · ক্রোম' }, where: { en: 'Cumilla · 9 days ago', bn: 'কুমিল্লা · ৯ দিন আগে' }, here: false },
  ]);
  const [codes, setCodes] = useState(false);

  // privacy
  const [hide, setHide] = useState(false);
  const [appLock, setAppLock] = useState(false);

  // data
  const [confirmClear, setConfirmClear] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [lowData, setLowData] = useState(false);

  // connections
  const [tg, setTg] = useState(false);
  const [morning, setMorning] = useState(true);
  const [token, setToken] = useState(false);

  // notifications
  const [quiet, setQuiet] = useState(true);
  const [from, setFrom] = useState('21:00');
  const [to, setTo] = useState('08:00');
  const [maxPush, setMaxPush] = useState(3);
  const [emailBills, setEmailBills] = useState(true);

  const wide = useWide();
  const [openId, setOpenId] = useState<string | null>('profile');
  useEffect(() => { if (wide && !openId) setOpenId('profile'); }, [wide, openId]);

  return (
    <Open.Provider value={{ id: openId, set: setOpenId }}>
    <div className="page settings">
      <Figure label={bn ? 'নিরাপদ সীমা' : 'Safe limit'} value={reserveNum}
        say={{ en: 'Your safe limit is fifty thousand taka. Forecash warns you before cash drops below it. Two-step sign-in is on.', bn: 'আপনার নিরাপদ সীমা পঞ্চাশ হাজার টাকা। ক্যাশ এর নিচে নামার আগেই ফোরক্যাশ সতর্ক করে। দুই ধাপে লগইন চালু আছে।' }}>
        {twoStep ? <Stamp kind="signed" land label={bn ? 'সুরক্ষিত' : 'Protected'} /> : <Stamp kind="watch" land label={bn ? 'দুই-ধাপ চালু করুন' : 'Turn on 2-step'} />}
      </Figure>

      {canGetApp() && <Action tone="quiet" icon="download" onClick={openGetApp}>{bn ? 'ফোনে অ্যাপ নামান' : 'Get the app on your phone'}</Action>}

      <div className="set-grid">
      {wide && <nav className="set-nav" aria-label={bn ? 'সেটিংসের অংশ' : 'Settings sections'}>
        {SECTIONS.map((x) => <button key={x.id} className="tab" aria-current={openId === x.id ? 'true' : undefined} onClick={() => setOpenId(x.id)}><Ico name={x.icon} /> <span>{pick(x.label)}</span></button>)}
      </nav>}
      <div className="set-secs plate">
      <Section id="profile" icon="shop" title={bn ? 'ব্যবসার তথ্য' : 'Business profile'}>
        <div className="form">
          <label className="field"><span>{bn ? 'ব্যবসার নাম' : 'Business name'}</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>{bn ? 'শহর' : 'City'}</span><input className="input" value={city} onChange={(e) => setCity(e.target.value)} /></label>
          <label className="field">
            <span>{bn ? 'নিরাপদ সীমা (টাকা)' : 'Safe limit (Tk)'}</span>
            <input className="input" inputMode="numeric" value={digits(reserve, bn)} onChange={(e) => setReserve(latin(e.target.value).replace(/\D/g, '').slice(0, 8))} />
            <small>{bn ? 'ক্যাশ এর নিচে নামার আগে সতর্কতা পাবেন' : 'You are warned before cash drops below this'}</small>
          </label>
        </div>
        <div className="act-row">
          <button className="btn primary" onClick={() => show('profile')}><Ico name="check" size={18} /> {bn ? 'সংরক্ষণ' : 'Save'}</button>
          <Sample on={flash === 'profile'} text={{ en: 'Sample only: kept on this screen.', bn: 'নমুনা মাত্র: শুধু এই স্ক্রিনে রাখা হয়েছে।' }} />
        </div>
      </Section>

      <Section id="team" icon="users" title={bn ? 'দল ও ভূমিকা' : 'Team & roles'}>
        <ul className="members">
          {team.map((m) => (
            <li key={m.id}>
              <span className="av" aria-hidden="true">{(bn ? m.nameBn : m.name).charAt(0)}</span>
              <div className="lbl"><b>{bn ? m.nameBn : m.name}{m.you ? (bn ? ' (আপনি)' : ' (you)') : ''}</b><small className="muted"> · {pick(ROLES[m.role].can)}</small></div>
              <div className="act-row">
                {m.role === 'owner' ? <Stamp kind="signed" label={pick(ROLES.owner.label)} /> : (
                  <>
                    <select className="input" value={m.role} aria-label={`${bn ? 'ভূমিকা' : 'Role'}: ${bn ? m.nameBn : m.name}`}
                      onChange={(e) => setTeam((t) => t.map((x) => (x.id === m.id ? { ...x, role: e.target.value as Role } : x)))}>
                      {(['bookkeeper', 'approver', 'viewer'] as const).map((r) => <option key={r} value={r}>{pick(ROLES[r].label)}</option>)}
                    </select>
                    {removing === m.id ? (
                      <>
                        <button className="btn danger sm" onClick={() => { setTeam((t) => t.filter((x) => x.id !== m.id)); setRemoving(null); }}>{bn ? 'হ্যাঁ, সরান' : 'Yes, remove'}</button>
                        <button className="btn ghost sm" onClick={() => setRemoving(null)}>{bn ? 'থাক' : 'Keep'}</button>
                      </>
                    ) : <button className="btn ghost sm" onClick={() => setRemoving(m.id)}><Ico name="trash" size={16} /> {bn ? 'সরান' : 'Remove'}</button>}
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="inset">
          <h3>{bn ? 'লিংক দিয়ে কাউকে যোগ করুন' : 'Invite someone by link'}</h3>
          <Seg label={bn ? 'নতুন সদস্যের ভূমিকা' : 'Role for the new person'} value={inviteRole} onChange={(r) => { setInviteRole(r); setInvite(false); }}
            options={(['bookkeeper', 'approver', 'viewer'] as const).map((r) => ({ id: r, label: pick(ROLES[r].label) }))} />
          <span className="muted">{pick(ROLES[inviteRole].can)}. {bn ? 'কেউ টাকা পাঠাতে পারেন না।' : 'Nobody can move money.'}</span>
          {invite ? (
            <>
              <span className="token">fc.link/join/••••-7Q2K · {pick(ROLES[inviteRole].label)} · {bn ? '৭ দিন' : '7 days'}</span>
              <div className="act-row">
                <button className="btn ghost" onClick={() => show('invite')}><Ico name="copy" size={18} /> {bn ? 'লিংক কপি' : 'Copy link'}</button>
                <Sample on={flash === 'invite'} text={{ en: 'Sample only: this invite link does not work.', bn: 'নমুনা মাত্র: এই আমন্ত্রণ লিংক কাজ করে না।' }} />
              </div>
            </>
          ) : (
            <div className="act-row"><button className="btn primary" onClick={() => setInvite(true)}><Ico name="link" size={18} /> {bn ? 'আমন্ত্রণ লিংক তৈরি' : 'Make invite link'}</button></div>
          )}
        </div>
      </Section>

      <Section id="currency" icon="coins" title={bn ? 'মুদ্রা' : 'Currency'}>
        <SettingRow title={bn ? 'হিসাবের মুদ্রা' : 'Workspace currency'} desc={bn ? 'সব হিসাব টাকায় রাখা হয়' : 'All records are kept in taka'}>
          <b>BDT · ৳</b>
        </SettingRow>
        <SettingRow title={bn ? 'আনুমানিক ডলার দেখান' : 'Show approximate USD'} desc={bn ? 'বিদেশি ক্রেতার সাথে কথা বলতে সুবিধা' : 'Handy when talking to buyers abroad'}>
          <Switch on={usd} onChange={setUsd} label={bn ? 'আনুমানিক ডলার দেখান' : 'Show approximate USD'} />
        </SettingRow>
        {usd && (
          <SettingRow title={bn ? 'আপনার রেট' : 'Your rate'} desc={bn ? 'রেট আপনি লেখেন; Forecash কোথাও থেকে রেট আনে না' : 'You type the rate; Forecash does not fetch rates'}>
            <span className="inline">
              <span>1 USD =</span>
              <input className="input" inputMode="decimal" value={digits(rate, bn)} onChange={(e) => setRate(latin(e.target.value).replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 7))} aria-label={bn ? 'এক ডলারে কত টাকা' : 'Taka per US dollar'} />
              <span>Tk</span>
            </span>
          </SettingRow>
        )}
        <div className="peek">
          <span className="muted">{bn ? 'উদাহরণ: করিম টেক্সটাইলের বিল' : 'Example: Karim Textile bill'}</span>
          <span className="peek-amt">{taka(420_000, lang)}{usd && rateNum > 0 && <span className="muted"> {usdText(420_000)}</span>}</span>
        </div>
      </Section>

      <Section id="security" icon="lock" title={bn ? 'নিরাপত্তা' : 'Security'}>
        <SettingRow title={bn ? 'দুই-ধাপ লগইন' : 'Two-step sign-in'} desc={bn ? 'নতুন ফোনে লগইনে SMS কোডও লাগবে' : 'A new phone also needs an SMS code to sign in'}>
          <Switch on={twoStep} onChange={setTwoStep} label={bn ? 'দুই-ধাপ লগইন' : 'Two-step sign-in'} />
        </SettingRow>
        <div className="set-row tall">
          <div><b>{bn ? 'যেসব ফোনে লগইন আছে' : 'Signed-in phones'}</b><small>{bn ? 'চেনেন না এমন কিছু দেখলে লগআউট করুন' : 'Sign out anything you do not recognise'}</small></div>
          <ul className="rows">
            {phones.map((p) => (
              <Row key={p.id} icon="phone" title={pick(p.name)} sub={pick(p.where)} action={p.here ? <Stamp kind="ok" label={bn ? 'এই ফোন' : 'This phone'} /> :
                  <Action tone="quiet" size="sm" onClick={() => { setPhones((ps) => ps.filter((x) => x.id !== p.id)); show('signout'); }}>{bn ? 'লগআউট' : 'Sign out'}</Action>} />
            ))}
          </ul>
          <Sample on={flash === 'signout'} text={{ en: 'Signed out on this screen (sample).', bn: 'এই স্ক্রিনে লগআউট হয়েছে (নমুনা)।' }} />
        </div>
        <SettingRow title={bn ? 'ব্যাকআপ কোড' : 'Backup codes'} desc={bn ? 'ফোন হারালে লগইনের জন্য। কাগজে লিখে রাখুন।' : 'For signing in if you lose your phone. Write them on paper.'}>
          <button className="btn ghost sm" aria-expanded={codes} onClick={() => setCodes((c) => !c)}><Ico name={codes ? 'eye' : 'key'} size={16} /> {codes ? (bn ? 'লুকান' : 'Hide') : (bn ? 'কোড দেখান' : 'Show codes')}</button>
        </SettingRow>
        {codes && (
          <>
            <ul className="codes" aria-label={bn ? 'নমুনা ব্যাকআপ কোড' : 'Sample backup codes'}>{CODES.map((c) => <li key={c}>{c}</li>)}</ul>
            <p className="note"><Ico name="alert" size={15} /> {bn ? 'নমুনা কোড, কাজ করে না। আসল কোড একবারই দেখানো হয়।' : 'Sample codes; they do not work. Real codes are shown only once.'}</p>
          </>
        )}
      </Section>

      <Section id="privacy" icon="eye" title={bn ? 'গোপনীয়তা' : 'Privacy'}>
        <SettingRow title={bn ? 'টাকার অঙ্ক লুকান' : 'Hide amounts'} desc={bn ? 'দোকানে অন্যরা স্ক্রিন দেখলে অঙ্ক ঝাপসা থাকবে' : 'Blurs figures when others can see your screen at the shop'}>
          <Switch on={hide} onChange={setHide} label={bn ? 'টাকার অঙ্ক লুকান' : 'Hide amounts'} />
        </SettingRow>
        <div className={`peek${hide ? ' blur' : ''}`}>
          <span className="muted">{bn ? 'নমুনা: আজ হাতে ক্যাশ' : 'Preview: cash in hand today'}</span>
          <span className="peek-amt" aria-hidden={hide}>{taka(cashNow(), lang)}</span>
          {hide && <span className="sr">{bn ? 'অঙ্ক লুকানো' : 'Amount hidden'}</span>}
        </div>
        <SettingRow title={bn ? 'অ্যাপ লক' : 'App lock'} desc={bn ? 'খুলতে পিন বা আঙুলের ছাপ লাগবে' : 'Needs your PIN or fingerprint to open'}>
          <Switch on={appLock} onChange={setAppLock} label={bn ? 'অ্যাপ লক' : 'App lock'} />
        </SettingRow>
      </Section>

      <Section id="data" icon="download" title={bn ? 'তথ্য' : 'Data'}>
        <SettingRow title={bn ? 'আপনার তথ্য নামান' : 'Download your data'} desc={bn ? 'তথ্য সবসময় আপনার' : 'Your records are always yours'}>
          <div className="act-row">
            <button className="btn ghost sm" onClick={() => show('pdf')}><Ico name="download" size={16} /> {bn ? 'PDF রিপোর্ট' : 'PDF report'}</button>
            <button className="btn ghost sm" onClick={() => show('json')}><Ico name="download" size={16} /> {bn ? 'JSON ব্যাকআপ' : 'JSON backup'}</button>
          </div>
        </SettingRow>
        <Sample on={flash === 'pdf' || flash === 'json'} text={{ en: 'Sample only: no file was made.', bn: 'নমুনা মাত্র: কোনো ফাইল তৈরি হয়নি।' }} />
        <SettingRow title={bn ? 'কম ডেটা মোড' : 'Low-data mode'} desc={bn ? 'ছবি ছোট করে পাঠায়, অ্যানিমেশন কমায়' : 'Sends smaller photos and uses fewer animations'}>
          <Switch on={lowData} onChange={setLowData} label={bn ? 'কম ডেটা মোড' : 'Low-data mode'} />
        </SettingRow>
        <SettingRow title={bn ? 'সব তথ্য মুছুন' : 'Clear data'} desc={bn ? '৩০ দিনের মধ্যে ফিরিয়ে আনা যাবে' : 'You can restore it for 30 days'}>
          {cleared ? (
            <button className="btn ghost sm" onClick={() => setCleared(false)}>{bn ? 'ফিরিয়ে আনুন' : 'Restore'}</button>
          ) : confirmClear ? (
            <div className="act-row">
              <button className="btn danger sm" onClick={() => { setCleared(true); setConfirmClear(false); }}>{bn ? 'হ্যাঁ, মুছুন' : 'Yes, clear'}</button>
              <button className="btn ghost sm" onClick={() => setConfirmClear(false)}>{bn ? 'থাক' : 'Keep'}</button>
            </div>
          ) : (
            <button className="btn ghost sm" onClick={() => setConfirmClear(true)}><Ico name="trash" size={16} /> {bn ? 'মুছুন' : 'Clear data'}</button>
          )}
        </SettingRow>
        {confirmClear && <p className="note"><Ico name="alert" size={15} /> {bn ? 'সব হিসাব সরিয়ে রাখা হবে। সোম ২৮ ডিসেম্বর পর্যন্ত ফিরিয়ে আনতে পারবেন।' : 'All records will be put aside. You can restore them until Mon 28 Dec.'}</p>}
        {cleared && <Sample on text={{ en: 'Sample only: cleared on this screen. Restorable until Mon 28 Dec.', bn: 'নমুনা মাত্র: এই স্ক্রিনে মোছা হয়েছে। সোম ২৮ ডিসেম্বর পর্যন্ত ফেরানো যাবে।' }} />}
      </Section>

      <Section id="connections" icon="link" title={bn ? 'সংযোগ' : 'Connections'}>
        <SettingRow title={bn ? 'টেলিগ্রাম বট' : 'Telegram bot'} desc={tg ? (bn ? 'সংযুক্ত (নমুনা)' : 'Connected (sample)') : (bn ? 'টেলিগ্রামে ক্যাশের খবর পান' : 'Get cash news in Telegram')}>
          {tg ? <button className="btn ghost sm" onClick={() => setTg(false)}>{bn ? 'বিচ্ছিন্ন করুন' : 'Disconnect'}</button>
            : <button className="btn primary sm" onClick={() => setTg(true)}><Ico name="send" size={16} /> {bn ? 'সংযুক্ত করুন' : 'Connect'}</button>}
        </SettingRow>
        {tg && (
          <SettingRow title={bn ? 'সকালের সারাংশ' : 'Morning summary'} desc={bn ? 'প্রতিদিন সকাল ৮টায় এক লাইনে ক্যাশের খবর' : 'One line about your cash at 8 am every day'}>
            <Switch on={morning} onChange={setMorning} label={bn ? 'সকালের সারাংশ' : 'Morning summary'} />
          </SettingRow>
        )}
        <div className="set-row tall">
          <div><b>{bn ? 'অন্য টুলের জন্য শুধু-দেখার টোকেন' : 'Read-only access token for other tools'}</b><small>{bn ? 'অঙ্ক দেখতে পারে; হিসাব বদলাতে বা টাকা পাঠাতে কখনো পারে না' : 'Can see figures; can never change records or move money'}</small></div>
          {token ? (
            <div className="inset">
              <span className="token" aria-label={bn ? 'লুকানো টোকেন, শেষে 7Q2K' : 'Masked token ending 7Q2K'}>fc_ro_••••••••••••7Q2K</span>
              <span className="muted">{bn ? 'তৈরি শনি ২৮ নভে ২০২৬ · শেষ শুক্র ২৬ ফেব্রু ২০২৭ (৯০ দিন)' : 'Made Sat 28 Nov 2026 · ends Fri 26 Feb 2027 (90 days)'}</span>
              <div className="act-row"><button className="btn danger sm" onClick={() => { setToken(false); show('revoked'); }}><Ico name="x" size={16} /> {bn ? 'বাতিল করুন' : 'Revoke'}</button></div>
            </div>
          ) : (
            <div className="act-row">
              <button className="btn ghost" onClick={() => setToken(true)}><Ico name="key" size={18} /> {bn ? '৯০ দিনের টোকেন তৈরি' : 'Create 90-day token'}</button>
              <Sample on={flash === 'revoked'} text={{ en: 'Token revoked (sample).', bn: 'টোকেন বাতিল হয়েছে (নমুনা)।' }} />
            </div>
          )}
        </div>
      </Section>

      <Section id="notifications" icon="bell" title={bn ? 'নোটিফিকেশন' : 'Notifications'}>
        <SettingRow title={bn ? 'নীরব সময়' : 'Quiet hours'} desc={bn ? 'এই সময়ে শুধু জরুরি ক্যাশ সতর্কতা আসে' : 'Only urgent cash alerts come through'}>
          <Switch on={quiet} onChange={setQuiet} label={bn ? 'নীরব সময়' : 'Quiet hours'} />
        </SettingRow>
        {quiet && (
          <div className="set-row">
            <div><b>{bn ? 'কখন থেকে কখন' : 'From and to'}</b><small>{bn ? `${clock(from, true)} থেকে ${clock(to, true)}` : `${clock(from, false)} to ${clock(to, false)}`}</small></div>
            <span className="inline">
              <input className="input" type="time" value={from} onChange={(e) => setFrom(e.target.value)} aria-label={bn ? 'শুরু' : 'Starts'} />
              <Ico name="arrow" size={16} />
              <input className="input" type="time" value={to} onChange={(e) => setTo(e.target.value)} aria-label={bn ? 'শেষ' : 'Ends'} />
            </span>
          </div>
        )}
        <SettingRow title={bn ? 'দিনে সর্বোচ্চ নোটিফিকেশন' : 'Most pushes a day'} desc={bn ? 'জরুরি ক্যাশ সতর্কতা সবসময় আসবে' : 'Urgent cash alerts always come through'}>
          <span className="stepper">
            <button className="icon-btn" onClick={() => setMaxPush((n) => Math.max(1, n - 1))} disabled={maxPush <= 1} aria-label={bn ? 'কমান' : 'Fewer'}><Ico name="minus" /></button>
            <output aria-live="polite">{digits(maxPush, bn)}</output>
            <button className="icon-btn" onClick={() => setMaxPush((n) => Math.min(5, n + 1))} disabled={maxPush >= 5} aria-label={bn ? 'বাড়ান' : 'More'}><Ico name="add" /></button>
          </span>
        </SettingRow>
        <SettingRow title={bn ? 'ইমেইলে বিলের মনে করানো' : 'Email bill reminders'} desc={bn ? 'বিলের শেষ দিনের ২ দিন আগে' : '2 days before a bill is due'}>
          <Switch on={emailBills} onChange={setEmailBills} label={bn ? 'ইমেইলে বিলের মনে করানো' : 'Email bill reminders'} />
        </SettingRow>
      </Section>
      </div>
      </div>
    </div>
    </Open.Provider>
  );
}
