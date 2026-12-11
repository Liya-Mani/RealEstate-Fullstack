import { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

// One pulsing wrapper per skeleton; blocks inside just use bg-gray-200.
function Pulse({ children }: { children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}

const Bar = ({ className = "" }: { className?: string }) => (
  <View className={`bg-gray-200 rounded-lg ${className}`} />
);

// Mirrors components/PropertyCard.tsx (w-28 image + info column).
export function PropertyCardSkeleton() {
  return (
    <Pulse>
      <View className="flex-row bg-white rounded-2xl mb-4 overflow-hidden">
        <View className="w-28 h-28 bg-gray-200" />
        <View className="flex-1 p-3 justify-between">
          <View>
            <Bar className="h-4 w-3/4 mb-2" />
            <Bar className="h-3 w-1/2" />
          </View>
          <View className="flex-row items-center justify-between">
            <Bar className="h-4 w-16" />
            <Bar className="h-3 w-20" />
          </View>
        </View>
      </View>
    </Pulse>
  );
}

// Mirrors components/FeaturedCard.tsx (w-72, h-44 image, info below).
export function FeaturedCardSkeleton() {
  return (
    <Pulse>
      <View className="w-72 mr-4 rounded-3xl overflow-hidden bg-white">
        <View className="w-full h-44 bg-gray-200" />
        <View className="p-4">
          <Bar className="h-4 w-2/3 mb-2" />
          <Bar className="h-3 w-1/2 mb-3" />
          <View className="flex-row items-center justify-between">
            <Bar className="h-4 w-20" />
            <Bar className="h-3 w-16" />
          </View>
        </View>
      </View>
    </Pulse>
  );
}

// Property detail: full-width image carousel area, then info bars.
export function PropertyDetailSkeleton() {
  return (
    <Pulse>
      <View className="bg-gray-200 w-full h-80" />
      <View className="p-5">
        <Bar className="h-6 w-3/4 mb-3" />
        <Bar className="h-4 w-1/2 mb-5" />
        <View className="flex-row gap-3 mb-5">
          <Bar className="h-8 flex-1" />
          <Bar className="h-8 flex-1" />
          <Bar className="h-8 flex-1" />
        </View>
        <Bar className="h-4 w-full mb-2" />
        <Bar className="h-4 w-full mb-2" />
        <Bar className="h-4 w-2/3" />
      </View>
    </Pulse>
  );
}

// Profile: centered avatar + name bars, then menu rows.
export function ProfileSkeleton() {
  return (
    <Pulse>
      <View className="items-center py-8 px-6">
        <View className="w-24 h-24 rounded-full bg-gray-200 mb-4" />
        <Bar className="h-5 w-40 mb-2" />
        <Bar className="h-3 w-56" />
      </View>
      <View className="px-6">
        {[0, 1, 2, 3].map((i) => (
          <Bar key={i} className="h-12 w-full mb-3 rounded-2xl" />
        ))}
      </View>
    </Pulse>
  );
}
