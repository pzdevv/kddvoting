export function normalizeSymbol(input?: string): string {
  if (!input) return 'award';
  const val = input.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (val.includes('dog') || val.includes('canine') || val.includes('puppy') || val.includes('pet')) return 'dog';
  if (val.includes('house') || val.includes('home') || val.includes('building')) return 'house';
  if (val.includes('heart') || val.includes('love')) return 'heart';
  if (val.includes('scissor') || val.includes('cut')) return 'scissor';
  if (val.includes('pencil') || val.includes('pen')) return 'pencil';
  if (val.includes('book') || val.includes('read')) return 'book';
  if (val.includes('key') || val.includes('lock')) return 'key';
  if (val.includes('fish') || val.includes('water')) return 'fish';
  if (val.includes('leaf') || val.includes('tree') || val.includes('nature') || val.includes('eco')) return 'leaf';
  if (val.includes('laptop') || val.includes('computer')) return 'laptop';
  if (val.includes('rocket')) return 'rocket';
  if (val.includes('music') || val.includes('song')) return 'music';
  if (val.includes('cpu') || val.includes('chip') || val.includes('tech')) return 'cpu';
  if (val.includes('briefcase')) return 'briefcase';
  if (val.includes('file') || val.includes('doc')) return 'file-text';
  if (val.includes('star')) return 'star';
  if (val.includes('shield')) return 'shield';
  if (val.includes('award') || val.includes('trophy')) return 'award';
  return 'award';
}
