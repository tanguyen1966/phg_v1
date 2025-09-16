import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Linking,
  Modal,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Calendar, Clock, ExternalLink, X, RefreshCw } from 'lucide-react-native';
import { colors } from '../constants/colors';
import { NewsArticle } from '../types/news';
import { newsAPI } from '../services/api';
import { useAuthStore } from '../store/auth-store';
import EmptyState from '../components/EmptyState';

export default function HealthNewsScreen() {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);
  
  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await newsAPI.getHealthNewsFromDjango();
      
      // Check if data is an array (articles only) or an object with articles property
      if (Array.isArray(data)) {
        setArticles(data);
      } else if (data && Array.isArray(data.articles)) {
        setArticles(data.articles);
        
        // If there's user details, store them
        if (data.userdtl) {
          setUserDetails(data.userdtl);
        }
      } else {
        // If we can't determine the structure, set empty articles
        setArticles([]);
        console.error('Unexpected data structure:', data);
      }
      
      // Extract unique categories from articles
      const articlesArray = Array.isArray(data) ? data : (data?.articles || []);
      const uniqueCategories = Array.from(new Set(articlesArray.map(article => article.category)));
      setCategories(uniqueCategories);
    } catch (err) {
      console.error('Error fetching health news:', err);
      setError('Failed to load health news. Please try again later.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    fetchArticles();
  }, []);
  
  const onRefresh = () => {
    setRefreshing(true);
    fetchArticles();
  };
  
  // Filter articles by category
  const filteredArticles = activeCategory 
    ? articles.filter(article => article.category === activeCategory)
    : articles;
  
  const handleArticlePress = (article: NewsArticle) => {
    setSelectedArticle(article);
    setShowArticleModal(true);
  };
  
  const handleOpenExternalLink = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        console.error('Cannot open URL:', url);
      }
    } catch (error) {
      console.error('Error opening URL:', error);
    }
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  const renderArticleCard = (article: NewsArticle) => (
    <TouchableOpacity
      key={article.id}
      style={styles.articleCard}
      onPress={() => handleArticlePress(article)}
    >
      <Image 
        source={{ uri: article.image }} 
        style={styles.articleImage}
        resizeMode="cover"
      />
      
      <View style={styles.articleContent}>
        <View style={styles.articleMeta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{article.category}</Text>
          </View>
          <View style={styles.dateContainer}>
            <Clock size={12} color={colors.textLight} />
            <Text style={styles.dateText}>{formatDate(article.publishedAt)}</Text>
          </View>
        </View>
        
        <Text style={styles.articleTitle}>{article.title}</Text>
        <Text style={styles.articleSummary} numberOfLines={3}>{article.summary}</Text>
        
        <View style={styles.articleSource}>
          <Text style={styles.sourceText}>Source: {article.source}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
  
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading health news...</Text>
      </SafeAreaView>
    );
  }
  
  if (error && !refreshing) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchArticles}>
          <RefreshCw size={20} color={colors.white} />
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container} edges={['right', 'left', 'top']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#734f96', padding: 12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={{ color: colors.white, fontSize: 20, fontWeight: 'bold', marginLeft: 16 }}>Health News</Text>
      </View>
      
      {/* Categories Filter */}
      <View style={styles.categoriesContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
        >
          <TouchableOpacity
            style={[
              styles.categoryButton,
              activeCategory === null && styles.activeCategoryButton
            ]}
            onPress={() => setActiveCategory(null)}
          >
            <Text style={[
              styles.categoryButtonText,
              activeCategory === null && styles.activeCategoryButtonText
            ]}>
              All
            </Text>
          </TouchableOpacity>
          
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                activeCategory === category && styles.activeCategoryButton
              ]}
              onPress={() => setActiveCategory(category)}
            >
              <Text style={[
                styles.categoryButtonText,
                activeCategory === category && styles.activeCategoryButtonText
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      {/* Articles List */}
      <ScrollView 
        style={styles.articlesContainer}
        contentContainerStyle={styles.articlesContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {filteredArticles.length > 0 ? (
          filteredArticles.map(article => renderArticleCard(article))
        ) : (
          <EmptyState message={
            activeCategory 
              ? `No articles found in the "${activeCategory}" category.` 
              : "No articles available at the moment."
          } />
        )}
      </ScrollView>
      
      {/* Article Detail Modal */}
      <Modal
        visible={showArticleModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowArticleModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowArticleModal(false)}
              >
                <X size={24} color={colors.text} />
              </TouchableOpacity>
              
              {selectedArticle && (
                <TouchableOpacity 
                  style={styles.externalLinkButton}
                  onPress={() => handleOpenExternalLink(selectedArticle.url)}
                >
                  <ExternalLink size={20} color={colors.primary} />
                  <Text style={styles.externalLinkText}>Read Full Article</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {selectedArticle && (
              <ScrollView 
                style={styles.articleDetailContainer}
                contentContainerStyle={styles.articleDetailContent}
                showsVerticalScrollIndicator={false}
              >
                <Image 
                  source={{ uri: selectedArticle.image }} 
                  style={styles.articleDetailImage}
                  resizeMode="cover"
                />
                
                <View style={styles.articleDetailMeta}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{selectedArticle.category}</Text>
                  </View>
                  <View style={styles.dateContainer}>
                    <Calendar size={14} color={colors.textLight} />
                    <Text style={styles.dateText}>{formatDate(selectedArticle.publishedAt)}</Text>
                  </View>
                </View>
                
                <Text style={styles.articleDetailTitle}>{selectedArticle.title}</Text>
                <Text style={styles.articleDetailAuthor}>By {selectedArticle.author}</Text>
                <Text style={styles.articleDetailSource}>Source: {selectedArticle.source}</Text>
                
                <Text style={styles.articleDetailSummary}>{selectedArticle.summary}</Text>
                
                <Text style={styles.articleDetailContent}>{selectedArticle.content}</Text>
                
                {selectedArticle.tags && selectedArticle.tags.length > 0 && (
                  <View style={styles.tagsContainer}>
                    <Text style={styles.tagsLabel}>Tags:</Text>
                    <View style={styles.tagsList}>
                      {selectedArticle.tags.map((tag, index) => (
                        <View key={index} style={styles.tagBadge}>
                          <Text style={styles.tagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
                
                <TouchableOpacity 
                  style={styles.readMoreButton}
                  onPress={() => handleOpenExternalLink(selectedArticle.url)}
                >
                  <Text style={styles.readMoreButtonText}>Read Full Article</Text>
                  <ExternalLink size={16} color={colors.white} />
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: colors.textDark,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    height: 200,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
  },
  categoriesContainer: {
    backgroundColor: colors.white,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  categoriesContent: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.grayLight,
    marginRight: 8,
  },
  activeCategoryButton: {
    backgroundColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  activeCategoryButtonText: {
    color: colors.white,
  },
  articlesContainer: {
    flex: 1,
  },
  articlesContent: {
    padding: 16,
    paddingBottom: 40,
  },
  articleCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  articleImage: {
    width: '100%',
    height: 180,
  },
  articleContent: {
    padding: 16,
  },
  articleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: colors.primaryLight,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: colors.textLight,
    marginLeft: 4,
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  articleSummary: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  articleSource: {
    marginTop: 8,
  },
  sourceText: {
    fontSize: 12,
    color: colors.textLight,
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    padding: 4,
  },
  externalLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  externalLinkText: {
    color: colors.primary,
    fontWeight: '500',
    marginLeft: 6,
  },
  articleDetailContainer: {
    flex: 1,
  },
  articleDetailContent: {
    padding: 16,
    paddingBottom: 40,
  },
  articleDetailImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 16,
  },
  articleDetailMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  articleDetailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 8,
  },
  articleDetailAuthor: {
    fontSize: 14,
    color: colors.textDark,
    marginBottom: 4,
  },
  articleDetailSource: {
    fontSize: 14,
    color: colors.textLight,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  articleDetailSummary: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textDark,
    marginBottom: 16,
    lineHeight: 24,
  },
  articleDetailContent: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    marginBottom: 24,
  },
  tagsContainer: {
    marginBottom: 24,
  },
  tagsLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textDark,
    marginBottom: 8,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagBadge: {
    backgroundColor: colors.grayLight,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: colors.text,
  },
  readMoreButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  readMoreButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    marginRight: 8,
  },
});
