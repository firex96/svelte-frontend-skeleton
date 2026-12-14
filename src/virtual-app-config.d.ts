// vite/app-config-plugin.ts 가 제공하는 가상 모듈 — 빌드 때 고른 프로파일의 설정.
declare module 'virtual:app-config' {
	const config: import('./lib/config/profile-schema.ts').AppConfig;
	export default config;
}
