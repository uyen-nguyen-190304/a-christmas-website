/** Resolve a local wall-clock time against an IANA timezone, including its DST offset. */
export function zonedTarget(date: string, time: string, timezone: string): number {
  const wall = Date.parse(`${date}T${time}Z`);
  if (!Number.isFinite(wall)) throw new Error('The countdown needs a valid date and time.');
  const formatter = new Intl.DateTimeFormat('en-US', { timeZone: timezone, year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23' });
  let result = wall;
  for(let i=0;i<3;i++) {
    const parts=Object.fromEntries(formatter.formatToParts(new Date(result)).map(p=>[p.type,p.value]));
    const represented=Date.parse(`${parts['year']}-${parts['month']}-${parts['day']}T${parts['hour']}:${parts['minute']}:${parts['second']}Z`);
    result += wall - represented;
  }
  return result;
}
export function remaining(target: number, now: number) {
  const total=Math.max(0,Math.floor((target-now)/1000));
  return { days:Math.floor(total/86400), hours:Math.floor(total%86400/3600), minutes:Math.floor(total%3600/60), seconds:total%60, arrived:target<=now };
}
