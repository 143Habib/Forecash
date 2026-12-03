// Packs dist/ into public/forecash.apk with Google's command-line tools. No Gradle, no Android Studio.
//   npm run build && npm run apk && npm run build
// Needs: JAVA_HOME, ANDROID_BUILD_TOOLS (build-tools folder), ANDROID_JAR (platform android.jar),
//        APK_KEYSTORE and APK_KEY_PASSWORD_FILE (never keep these two in the repository).
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const { JAVA_HOME, ANDROID_BUILD_TOOLS: T, ANDROID_JAR: JAR, APK_KEYSTORE: KS, APK_KEY_PASSWORD_FILE: PW } = process.env;
for (const [k, v] of Object.entries({ JAVA_HOME, ANDROID_BUILD_TOOLS: T, ANDROID_JAR: JAR, APK_KEYSTORE: KS, APK_KEY_PASSWORD_FILE: PW })) if (!v) throw new Error(`${k} is not set`);
const VERSION = { code: '4', name: '1.3' };
const here = resolve('android'), out = join(here, 'out'), run = (cmd, ...a) => execFileSync(cmd, a, { stdio: 'inherit' });
const java = (...a) => run(join(JAVA_HOME, 'bin', 'java'), ...a), files = (d, e) => readdirSync(d, { recursive: true }).map(String).filter((f) => f.endsWith(e)).map((f) => join(d, f));

rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'classes'), { recursive: true });
cpSync('dist', join(out, 'assets', 'www'), { recursive: true, filter: (f) => !f.endsWith('.apk') });
run(join(T, 'aapt2'), 'compile', '--dir', join(here, 'res'), '-o', join(out, 'res.zip'));
run(join(T, 'aapt2'), 'link', '-I', JAR, '--manifest', join(here, 'AndroidManifest.xml'), '--min-sdk-version', '24', '--target-sdk-version', '34', '--version-code', VERSION.code, '--version-name', VERSION.name, '-o', join(out, 'raw.apk'), join(out, 'res.zip'));
run(join(JAVA_HOME, 'bin', 'javac'), '-nowarn', '-source', '11', '-target', '11', '-XDstringConcat=inline', '-classpath', JAR, '-d', join(out, 'classes'), ...files(join(here, 'java'), '.java'));
java('-cp', join(T, 'lib', 'd8.jar'), 'com.android.tools.r8.D8', '--release', '--min-api', '24', '--lib', JAR, '--output', out, ...files(join(out, 'classes'), '.class'));
// The web files are added one by one with "/" in their names. aapt2's own -A writes backslashes on Windows, and then Android finds none of them.
const web = readdirSync(join(out, 'assets'), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => relative(out, join(f.parentPath, f.name)).replaceAll(sep, '/'));
execFileSync(join(T, 'aapt'), ['add', 'raw.apk', 'classes.dex', ...web], { cwd: out, stdio: 'ignore' });
const inside = new Set(execFileSync(join(T, 'aapt'), ['list', 'raw.apk'], { cwd: out, encoding: 'utf8' }).split('\n').map((f) => f.trim()));
const lost = ['assets/www/index.html', ...web].filter((f) => !inside.has(f)); if (lost.length) throw new Error(`Missing from the app: ${lost.slice(0, 5).join(', ')}`);
run(join(T, 'zipalign'), '-f', '-p', '4', join(out, 'raw.apk'), join(out, 'aligned.apk'));
java('-jar', join(T, 'lib', 'apksigner.jar'), 'sign', '--ks', KS, '--ks-pass', `file:${PW}`, '--v4-signing-enabled', 'false', '--out', 'public/forecash.apk', join(out, 'aligned.apk'));
java('-jar', join(T, 'lib', 'apksigner.jar'), 'verify', '--print-certs', 'public/forecash.apk');
console.log('public/forecash.apk', (statSync('public/forecash.apk').size / 1048576).toFixed(1), 'MB');
