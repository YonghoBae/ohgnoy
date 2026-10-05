import { ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const inputClass =
  // px-3: Tailwind 기본 스타일이 input의 padding을 0으로 만들어 글자가 왼쪽 테두리에 붙었다
  'block w-full rounded-md border-0 px-3 py-1.5 ' +
  'bg-surface text-text-base ' +
  'shadow-sm ring-1 ring-inset ring-border ' +
  'placeholder:text-text-muted ' +
  'focus:ring-2 focus:ring-inset focus:ring-primary ' +
  'sm:text-sm sm:leading-6';

export const buttonPrimaryClass =
  'flex w-full justify-center rounded-md ' +
  'bg-primary hover:bg-primary-hover ' +
  'px-3 py-1.5 text-sm font-semibold leading-6 text-on-primary shadow-sm ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'focus-visible:outline-primary transition-colors';


// 같은 폼 안의 보조 동작(인증번호 보내기·확인 등). 마지막 제출 버튼과 구분되게 테두리만.
export const buttonSecondaryClass =
  'flex w-full justify-center rounded-md ' +
  'bg-surface ring-1 ring-inset ring-primary hover:bg-surface-2 ' +
  'px-3 py-1.5 text-sm font-semibold leading-6 text-primary ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'focus-visible:outline-primary transition-colors';
