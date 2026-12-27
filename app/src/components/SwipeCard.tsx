import { forwardRef, useImperativeHandle } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { fonts } from '@/constants/theme';
import { getUser } from '@/mocks';
import { Post } from '@/types';

export type Direzione = 'left' | 'right';
export type SwipeCardHandle = { swipe: (dir: Direzione) => void };

type Props = {
  post: Post;
  width: number;
  height: number;
  accent: string;
  onSwiped: (dir: Direzione) => void;
  onPress: () => void;
};

const tocco = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
const vibraFine = (dir: Direzione) =>
  dir === 'right'
    ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

export const SwipeCard = forwardRef<SwipeCardHandle, Props>(
  ({ post, width, height, accent, onSwiped, onPress }, ref) => {
    const x = useSharedValue(0);
    const y = useSharedValue(0);
    const oltre = useSharedValue(false); // già vibrato superando la soglia?
    const SOGLIA = width * 0.28;

    const autore = getUser(post.autoreId);
    const totale = post.capi.reduce((t, k) => t + (k.prezzo ?? 0), 0);

    const fine = (dir: Direzione) => {
      vibraFine(dir);
      onSwiped(dir);
    };

    useImperativeHandle(ref, () => ({
      swipe: dir => {
        x.value = withTiming(dir === 'right' ? width * 1.5 : -width * 1.5, { duration: 260 }, f => {
          if (f) runOnJS(fine)(dir);
        });
      },
    }));

    const pan = Gesture.Pan()
      .onUpdate(e => {
        x.value = e.translationX;
        y.value = e.translationY * 0.25;
        const fuori = Math.abs(e.translationX) > SOGLIA;
        if (fuori !== oltre.value) {
          oltre.value = fuori;
          if (fuori) runOnJS(tocco)();
        }
      })
      .onEnd(e => {
        oltre.value = false;
        if (Math.abs(x.value) > SOGLIA || Math.abs(e.velocityX) > 900) {
          const dir: Direzione = x.value > 0 ? 'right' : 'left';
          x.value = withTiming(Math.sign(x.value) * width * 1.5, { duration: 220 }, f => {
            if (f) runOnJS(fine)(dir);
          });
        } else {
          x.value = withSpring(0);
          y.value = withSpring(0);
        }
      });

    const tap = Gesture.Tap().onEnd(() => runOnJS(onPress)());
    const gesture = Gesture.Exclusive(pan, tap);

    const cardStyle = useAnimatedStyle(() => ({
      transform: [
        { translateX: x.value },
        { translateY: y.value },
        { rotate: `${interpolate(x.value, [-width, 0, width], [-12, 0, 12])}deg` },
      ],
    }));
    const desideriStyle = useAnimatedStyle(() => ({
      opacity: interpolate(x.value, [0, SOGLIA], [0, 1], Extrapolation.CLAMP),
    }));
    const saltaStyle = useAnimatedStyle(() => ({
      opacity: interpolate(x.value, [-SOGLIA, 0], [1, 0], Extrapolation.CLAMP),
    }));

    return (
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, { width, height }, cardStyle]}>
          <Image source={{ uri: post.foto }} style={StyleSheet.absoluteFill} />

          <View style={styles.autore}>
            <Image source={{ uri: autore.avatar }} style={styles.av} />
            <Text style={styles.autoreText}>{autore.username}</Text>
          </View>

          <Animated.View style={[styles.badge, styles.badgeRight, { borderColor: accent }, desideriStyle]}>
            <Text style={[styles.badgeText, { color: accent }]}>DESIDERI</Text>
          </Animated.View>
          <Animated.View style={[styles.badge, styles.badgeLeft, saltaStyle]}>
            <Text style={[styles.badgeText, { color: '#fff' }]}>SALTA</Text>
          </Animated.View>

          <View style={styles.info}>
            {!!post.didascalia && (
              <Text style={styles.titolo} numberOfLines={2}>{post.didascalia}</Text>
            )}
            <Text style={styles.meta}>
              {post.capi.length} {post.capi.length === 1 ? 'pezzo' : 'pezzi'}
              {totale > 0 ? ` · totale €${totale}` : ''}
              {post.occasione ? ` · ${post.occasione}` : ''}
            </Text>
          </View>
        </Animated.View>
      </GestureDetector>
    );
  }
);

const styles = StyleSheet.create({
  card: { position: 'absolute', borderRadius: 26, overflow: 'hidden', backgroundColor: '#ddd' },
  autore: {
    position: 'absolute', top: 14, left: 14, flexDirection: 'row', alignItems: 'center', gap: 7,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, padding: 4, paddingRight: 12,
  },
  av: { width: 24, height: 24, borderRadius: 12 },
  autoreText: { fontFamily: fonts.sansSemi, fontSize: 13, color: '#0E0E0E' },
  badge: { position: 'absolute', top: 70, borderWidth: 3, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 },
  badgeRight: { left: 20, transform: [{ rotate: '-12deg' }] },
  badgeLeft: { right: 20, borderColor: '#fff', transform: [{ rotate: '12deg' }] },
  badgeText: { fontFamily: fonts.sansBold, fontSize: 22, letterSpacing: 1 },
  info: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: 'rgba(14,14,14,0.5)' },
  titolo: { fontFamily: fonts.serif, fontSize: 22, color: '#fff', lineHeight: 26 },
  meta: { fontFamily: fonts.sansMedium, fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
});