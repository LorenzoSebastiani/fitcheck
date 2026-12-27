import { FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HomeHeader } from '@/components/HomeHeader';
import { PostCard } from '@/components/PostCard';
import { StoriesBar } from '@/components/StoriesBar';
import { useTheme } from '@/hooks/useTheme';
import { useStore } from '@/store/useStore';

export default function Home() {
  const c = useTheme();
  const posts = useStore(s => s.posts);
  const feed = [...posts].sort((a, b) => b.creatoIl.localeCompare(a.creatoIl));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={feed}
        keyExtractor={p => p.id}
        ListHeaderComponent={
          <>
            <HomeHeader />
            <StoriesBar />
            <View style={{ height: 1, backgroundColor: c.line }} />
          </>
        }
        renderItem={({ item }) => <PostCard post={item} />}
      />
    </SafeAreaView>
  );
}