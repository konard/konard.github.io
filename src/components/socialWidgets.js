import { getEmbedProvider } from '@link-foundation/ui-components/embed';
import '@link-foundation/ui-components/embed/providers/x';
import '@link-foundation/ui-components/embed/providers/vk';
import '@link-foundation/ui-components/embed/providers/telegram';

// Keep existing archive URLs, with the same validation as the mounted widget.
export function embedUrl(embed, theme) {
  const provider = getEmbedProvider(embed?.type);
  if (!provider?.validate(embed)) return null;
  if (embed.type === 'x') return `https://platform.twitter.com/embed/Tweet.html?id=${embed.id}&theme=${theme}&dnt=true`;
  if (embed.type === 'telegram') return `https://t.me/${embed.id}?embed=1&mode=tme${theme === 'dark' ? '&dark=1' : ''}`;
  if (embed.type === 'vk') return provider.url(embed) + '&width=auto';
  return null;
}
