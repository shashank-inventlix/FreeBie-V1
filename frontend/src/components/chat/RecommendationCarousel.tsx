import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Linking } from 'react-native';
import { ExternalLink } from 'lucide-react-native';

interface ProductRecommendation {
  title: string;
  source: string;
  price?: string;
  link: string;
  thumbnail?: string;
}

interface Props {
  recommendations: ProductRecommendation[];
}

export default function RecommendationCarousel({ recommendations }: Props) {
  if (!recommendations || recommendations.length === 0) return null;

  const handlePress = (url: string, title: string) => {
    const safeUrl = url || `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(title)}`;
    Linking.openURL(safeUrl).catch(err => console.error("Couldn't load page", err));
  };

  const renderItem = ({ item }: { item: ProductRecommendation }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => handlePress(item.link, item.title)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        {item.thumbnail ? (
          <Image source={{ uri: item.thumbnail }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderImage}>
            <ExternalLink size={24} color="#999" />
          </View>
        )}
      </View>
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.source} numberOfLines={1}>{item.source}</Text>
        {item.price && <Text style={styles.price}>{item.price}</Text>}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Recommended for you</Text>
      <FlatList
        data={recommendations}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    // marginBottom: 8,
  },
  header: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 10,
    marginLeft: 4,
  },
  listContent: {
    paddingRight: 16,
  },
  card: {
    width: 170,
    height : 280,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginRight: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#eee',
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.05,
    // shadowRadius: 3,
    // elevation: 2,
  },
  imageContainer: {
    width: '100%',
    height: 190,
    backgroundColor: '#f5f5f5',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    padding: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111',
    marginBottom: 2,
    lineHeight: 16,
  },
  source: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  price: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0066FF',
  }
});
