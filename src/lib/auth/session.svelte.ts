import type { RestoreResult } from './restore.ts';
import { registerSessionReset } from './session-reset.ts';
import type { UserInfo } from './user-info.ts';

/** 앱의 세션 상태(반응형). 복원이 끝나기 전에는 status 가 'restoring' 이다. */
export class SessionState {
	status = $state<'restoring' | 'ready'>('restoring');
	authenticated = $state(false);
	user = $state<UserInfo | null>(null);
	groups = $derived(this.user?.groups ?? []);

	#restoring: Promise<void> | null = null;
	/** 로그인·로그아웃마다 바뀐다. 그 사이에 끝난 복원 결과는 버린다. */
	#epoch = 0;

	/** 복원은 앱 생애 한 번이다. 두 번째 호출부터 같은 Promise 를 돌려준다. 실패하면 미인증으로 끝난다. */
	restoreOnce(run: () => Promise<RestoreResult>): Promise<void> {
		const epoch = this.#epoch;
		this.#restoring ??= run()
			.catch((): RestoreResult => ({ authenticated: false, user: null }))
			.then((result) => {
				if (epoch !== this.#epoch) return;
				this.authenticated = result.authenticated;
				this.user = result.user;
				this.status = 'ready';
			});
		return this.#restoring;
	}

	signIn(user: UserInfo): void {
		this.#epoch += 1;
		this.authenticated = true;
		this.user = user;
		this.status = 'ready';
	}

	signOut(): void {
		this.#epoch += 1;
		this.authenticated = false;
		this.user = null;
		this.status = 'ready';
	}

	snapshot(): { authenticated: boolean; groups: string[] } {
		return { authenticated: this.authenticated, groups: this.groups };
	}
}

export const session = new SessionState();

// 사용자에 묶인 상태는 세션 정리 때 함께 비운다(등록은 스토어를 만드는 모듈 안에서 한다).
registerSessionReset(() => session.signOut());
