import { goto } from '$app/navigation';

/**
 * 앱 안의 이동은 모두 이 함수를 거친다.
 * 이동할 경로는 가드 판정(guardDestination)·복귀 경로 검증(sanitizeRedirect)·라우트 표에서 나온 같은 출처의 경로다.
 * 그런 동적 경로는 resolve() 의 라우트 리터럴 타입에 맞출 수 없어, 규칙 예외를 이 한 곳에만 둔다(base 경로는 쓰지 않는다).
 */
export function navigateTo(path: string, options: { replace?: boolean } = {}): Promise<void> {
	// eslint-disable-next-line svelte/no-navigation-without-resolve -- 위 설명: 검증된 동적 경로
	return goto(path, { replaceState: options.replace ?? false });
}
