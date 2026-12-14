import { getAppContext } from '../app/context.ts';

/**
 * 화면 안의 부분 권한 — 현재 사용자가 그 그룹을 가졌는지(반응형). 권한 값을 상수로 고정하지 않는다.
 * 입력은 쿼리 훅과 같이 반응형(`() => T`)으로 받는다. 세션은 앱 컨텍스트에서 읽는다(컴포넌트 초기화 중에 부른다).
 */
export function usePermission(group: () => string): () => boolean {
	const { session } = getAppContext();
	return () => session.groups.includes(group());
}
