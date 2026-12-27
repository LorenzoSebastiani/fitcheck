import { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { User } from '@/types';

type Props = { user: User; right?: ReactNode };

export function UserRow({ user, right }: Props) {
  const c = useTheme();
  return (
    <View style={styles.row}>
      <Image source={{ uri: user.avatar }} style={[styles.avatar, { backgroundColor: c.chip }]} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: c.text }}>{user.username}</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: c.muted }}>{user.nome}</Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  avatar: { width: 48, height: 48, borderRadius: 16 },
});