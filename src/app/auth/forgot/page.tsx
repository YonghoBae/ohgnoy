import Link from 'next/link';
import { EMAIL } from '@/lib/constants';

const linkClass =
  'font-semibold text-primary hover:text-primary-hover transition-colors';

const Forgot = () => {
  return (
    <div id="auth-shell-root" className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm text-center">
        <h1 className="text-2xl font-bold leading-9 tracking-tight">
          비밀번호 찾기
        </h1>
        <p className="mt-4 text-sm text-text-muted">
          비밀번호 찾기는 아직 준비 중이에요. 급하면 가입한 이메일로{' '}
          <a
            href={`mailto:${EMAIL}`}
            className="font-semibold text-primary underline hover:text-primary-hover"
            translate="no"
          >
            {EMAIL}
          </a>
          에 메일을 보내 주세요. 확인하고 초기화해 드릴게요.
        </p>
        <p className="mt-10 flex justify-center gap-6 text-sm">
          <Link href="/auth/login" className={linkClass}>
            로그인
          </Link>
          <Link href="/" className={linkClass}>
            <span aria-hidden="true">←</span> 홈으로
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Forgot;
