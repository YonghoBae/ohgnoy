import { parseChatDate } from '@/lib/api/chat';

type Props = {
  dateString: string;
};

const dateFormatter = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' });

// parseChatDate also accepts Spring's LocalDateTime array / epoch forms and
// returns null (never throws) on anything unparseable.
const DateFormatter = ({ dateString }: Props) => {
  const date = parseChatDate(dateString);
  if (!date) {
    return null;
  }
  return (
    <time dateTime={date.toISOString()}>{dateFormatter.format(date)}</time>
  );
};

export default DateFormatter;
