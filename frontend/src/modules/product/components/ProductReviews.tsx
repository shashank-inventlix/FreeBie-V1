import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ActivityIndicator, Alert, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../../hooks/useTheme';
import { IProductAPI, IProductComment } from '../../../types/product.types';
import { useAuthStore } from '../../../store/useAuthStore';
import productService from '../../../api/services/product.service';

interface ProductReviewsProps {
  product: IProductAPI;
  onReviewAdded?: (updatedProduct: IProductAPI) => void;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({ product, onReviewAdded }) => {
  const { colors } = useTheme();
  const { isAuthenticated } = useAuthStore();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calculateDistribution = () => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (!product.comments || product.comments.length === 0) return dist;
    
    product.comments.forEach((c) => {
      const r = Math.round(c.rating);
      if (r >= 1 && r <= 5) {
        dist[r as keyof typeof dist]++;
      }
    });
    return dist;
  };

  const dist = calculateDistribution();
  const totalComments = product.comments?.length || 0;

  const handleSubmit = async () => {
    if (!rating || !comment.trim()) {
      Alert.alert('Error', 'Please provide a rating and a comment.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await productService.addReview(product.slug, rating, comment.trim());
      setModalVisible(false);
      setComment('');
      setRating(5);
      if (onReviewAdded) {
        onReviewAdded(response.data);
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (count: number, size = 16) => {
    return (
      <View style={{ flexDirection: 'row', gap: 2 }}>
        {[1, 2, 3, 4, 5].map((idx) => (
          <Ionicons 
            key={idx} 
            name="star" 
            size={size} 
            color={idx <= count ? '#FFB020' : '#E0E0E0'} 
          />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Overview Section */}
      <View style={styles.overviewContainer}>
        <View style={styles.ratingLeft}>
          <Text style={[styles.bigRating, { color: colors.text }]}>
            {product.rating.toFixed(1)}
          </Text>
          <View>
            {renderStars(Math.round(product.rating), 18)}
            <Text style={[styles.totalRatings, { color: colors.textSecondary }]}>
              {product.totalReviews} Ratings
            </Text>
          </View>
        </View>

        <View style={styles.barsContainer}>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = dist[star as keyof typeof dist];
            const percent = totalComments > 0 ? (count / totalComments) * 100 : 0;
            return (
              <View key={star} style={styles.barRow}>
                {renderStars(star, 12)}
                <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                  <View 
                    style={[styles.progressFill, { backgroundColor: colors.text, width: `${percent}%` }]} 
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Reviews List Header */}
      <View style={styles.reviewsHeader}>
        <Text style={[styles.reviewsCount, { color: colors.text }]}>
          {totalComments} Reviews
        </Text>
        
        <Pressable 
          style={[styles.addReviewBtn, { backgroundColor: colors.text }]}
          onPress={() => {
            if (!isAuthenticated) {
              Alert.alert('Login Required', 'Please login to submit a review.');
              return;
            }
            setModalVisible(true);
          }}
        >
          <Text style={[styles.addReviewText, { color: colors.background }]}>Write a Review</Text>
        </Pressable>
      </View>

      {/* Comments List */}
      <View style={styles.commentsList}>
        {product.comments?.map((c, idx) => (
          <View key={c.commentId || idx} style={styles.commentItem}>
            {renderStars(c.rating, 14)}
            <Text style={[styles.commentText, { color: colors.textSecondary }]}>
              {c.comment}
            </Text>
            <View style={styles.commentMeta}>
              <Text style={[styles.commentAuthor, { color: colors.text }]}>{c.username}</Text>
              <Text style={[styles.commentDate, { color: colors.textSecondary }]}>
                {' • '}{new Date(c.createdAt).toLocaleDateString()}
              </Text>
            </View>
            {idx < totalComments - 1 && (
              <View style={[styles.commentDivider, { backgroundColor: colors.border }]} />
            )}
          </View>
        ))}
      </View>

      {/* Add Review Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Write a Review</Text>
            
            <View style={styles.ratingSelect}>
              {[1, 2, 3, 4, 5].map((idx) => (
                <Pressable key={idx} onPress={() => setRating(idx)}>
                  <Ionicons 
                    name={idx <= rating ? "star" : "star-outline"} 
                    size={32} 
                    color="#FFB020" 
                  />
                </Pressable>
              ))}
            </View>

            <TextInput
              style={[
                styles.textInput, 
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceElevated }
              ]}
              placeholder="What do you think about this product?"
              placeholderTextColor={colors.textSecondary}
              multiline
              value={comment}
              onChangeText={setComment}
            />

            <View style={styles.modalActions}>
              <Pressable 
                style={[styles.modalBtn, { backgroundColor: colors.border }]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.modalBtnText, { color: colors.text }]}>Cancel</Text>
              </Pressable>
              <Pressable 
                style={[styles.modalBtn, { backgroundColor: colors.text }]} 
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.background} />
                ) : (
                  <Text style={[styles.modalBtnText, { color: colors.background }]}>Submit</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  overviewContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  ratingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bigRating: {
    fontSize: 48,
    fontFamily: 'Inter_700Bold',
  },
  totalRatings: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
  barsContainer: {
    flex: 1,
    marginLeft: 24,
    gap: 4,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    maxWidth: 100,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  divider: {
    height: 1,
    width: '100%',
    marginBottom: 24,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  reviewsCount: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  addReviewBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addReviewText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  commentsList: {
    gap: 16,
  },
  commentItem: {
    marginBottom: 16,
  },
  commentText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
    marginVertical: 12,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentAuthor: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  commentDate: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  commentDivider: {
    height: 1,
    width: '100%',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  ratingSelect: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    height: 100,
    textAlignVertical: 'top',
    fontFamily: 'Inter_400Regular',
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  },
  modalBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  }
});
