import config from 'virtual:app-config';
import type { AppConfig } from './profile-schema.ts';

/** 빌드 때 고른 프로파일의 설정. 런타임에 바뀌지 않는다. */
export const appConfig: AppConfig = config;
