import { NewsArticle } from '../types/news';

export const healthNews: NewsArticle[] = [
  {
    id: '1',
    title: 'New Study Shows Benefits of High-Intensity Interval Training',
    summary: 'Research reveals that short bursts of intense exercise can be more effective than longer moderate workouts.',
    content: 'A new study published in the Journal of Exercise Science has found that high-intensity interval training (HIIT) can produce significant health benefits in less time compared to traditional moderate-intensity continuous training. The research, conducted over a 12-week period with 200 participants, showed that those who engaged in HIIT workouts for just 20 minutes three times a week saw comparable improvements in cardiovascular health, insulin sensitivity, and body composition as those who performed moderate exercise for 45 minutes five times per week.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Journal of Exercise Science',
    author: 'Dr. Sarah Johnson',
    publishedAt: '2023-06-15T08:30:00Z',
    url: 'https://www.example.com/hiit-benefits',
    category: 'Fitness',
    tags: ['HIIT', 'Exercise', 'Cardiovascular Health', 'Research']
  },
  {
    id: '2',
    title: 'Mediterranean Diet Linked to Reduced Risk of Alzheimer\'s Disease',
    summary: 'Long-term study finds that following a Mediterranean diet may help protect brain health and cognitive function.',
    content: 'A comprehensive 20-year study has found strong evidence that adhering to a Mediterranean diet rich in olive oil, nuts, fish, fruits, vegetables, and whole grains may significantly reduce the risk of developing Alzheimer\'s disease and other forms of dementia. The research, which followed over 5,000 adults aged 65 and older, found that those who most closely followed the Mediterranean eating pattern had up to 40% lower risk of cognitive decline compared to those with different dietary habits. Researchers believe the anti-inflammatory and antioxidant properties of the diet\'s components play a key role in protecting brain health.',
    image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Neurology Today',
    author: 'Dr. Michael Patel',
    publishedAt: '2023-05-28T14:15:00Z',
    url: 'https://www.example.com/mediterranean-diet-alzheimers',
    category: 'Nutrition',
    tags: ['Mediterranean Diet', 'Alzheimer\'s', 'Brain Health', 'Nutrition']
  },
  {
    id: '3',
    title: 'Sleep Quality More Important Than Quantity, Experts Say',
    summary: 'New research suggests that the quality of sleep matters more than the number of hours for overall health.',
    content: 'Sleep researchers at the National Sleep Foundation have published findings indicating that sleep quality may be more crucial than sleep duration for maintaining optimal health. The study analyzed sleep patterns of over 3,000 adults and found that those who experienced deeper, uninterrupted sleep showed better cognitive performance, immune function, and emotional regulation, even when sleeping fewer total hours than others. Factors that contributed to higher quality sleep included consistent sleep schedules, proper bedroom environment, limited screen time before bed, and regular exercise. The researchers recommend focusing on sleep hygiene practices rather than simply trying to increase hours in bed.',
    image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'National Sleep Foundation',
    author: 'Dr. Emily Chen',
    publishedAt: '2023-06-02T10:45:00Z',
    url: 'https://www.example.com/sleep-quality-research',
    category: 'Sleep',
    tags: ['Sleep Quality', 'Sleep Hygiene', 'Health', 'Research']
  },
  {
    id: '4',
    title: 'Mindfulness Meditation Shown to Reduce Anxiety and Depression',
    summary: 'Clinical trials demonstrate the effectiveness of regular mindfulness practice for mental health.',
    content: 'A series of clinical trials conducted at major universities has provided strong evidence that regular mindfulness meditation practice can significantly reduce symptoms of anxiety and depression. The research, which included over 2,500 participants across multiple studies, found that those who practiced mindfulness meditation for just 10-15 minutes daily for eight weeks experienced a 30% reduction in anxiety symptoms and a 25% decrease in depressive symptoms compared to control groups. Brain imaging studies showed increased activity in regions associated with emotional regulation and decreased activity in areas linked to stress response. Mental health professionals are increasingly recommending mindfulness as a complementary approach alongside traditional treatments.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Journal of Mental Health',
    author: 'Dr. Robert Williams',
    publishedAt: '2023-05-20T09:00:00Z',
    url: 'https://www.example.com/mindfulness-mental-health',
    category: 'Mental Health',
    tags: ['Mindfulness', 'Meditation', 'Anxiety', 'Depression', 'Mental Health']
  },
  {
    id: '5',
    title: 'Strength Training Important for Healthy Aging, Study Finds',
    summary: 'Research highlights the benefits of resistance training for maintaining muscle mass and bone density as we age.',
    content: 'A landmark study published in the Journal of Aging and Physical Activity has emphasized the critical importance of strength training for healthy aging. The research, which followed adults aged 60-85 over a period of five years, found that those who engaged in regular resistance training twice a week maintained significantly more muscle mass, bone density, and functional mobility compared to those who only performed cardiovascular exercise or were sedentary. Participants who combined both strength and aerobic exercise saw the best overall health outcomes. Researchers noted that it\'s never too late to start, with even participants who began strength training in their 80s showing meaningful improvements in strength and mobility.',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Journal of Aging and Physical Activity',
    author: 'Dr. Jennifer Martinez',
    publishedAt: '2023-06-10T11:30:00Z',
    url: 'https://www.example.com/strength-training-aging',
    category: 'Fitness',
    tags: ['Strength Training', 'Aging', 'Muscle Mass', 'Bone Health']
  },
  {
    id: '6',
    title: 'Gut Microbiome Plays Crucial Role in Immune System Function',
    summary: 'Scientists discover new connections between gut bacteria and immune response.',
    content: 'Groundbreaking research from the Center for Microbiome Research has revealed new insights into how the gut microbiome influences immune system function. The study identified specific bacterial strains that appear to regulate immune responses throughout the body, potentially affecting everything from infection resistance to autoimmune disease risk. Scientists found that individuals with diverse gut microbiomes showed more balanced immune responses, while those with less bacterial diversity were more prone to inflammation and immune dysregulation. Diet was identified as a key factor in promoting beneficial gut bacteria, with fiber-rich foods, fermented products, and limited processed foods associated with healthier microbiome profiles. These findings could lead to new therapeutic approaches for immune-related conditions.',
    image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Center for Microbiome Research',
    author: 'Dr. Thomas Lee',
    publishedAt: '2023-05-15T13:20:00Z',
    url: 'https://www.example.com/gut-microbiome-immune-system',
    category: 'Nutrition',
    tags: ['Gut Health', 'Microbiome', 'Immune System', 'Nutrition']
  },
  {
    id: '7',
    title: 'Regular Nature Exposure Linked to Better Mental Health Outcomes',
    summary: 'Research shows spending time in natural environments can reduce stress and improve psychological wellbeing.',
    content: 'A comprehensive review of over 100 studies has confirmed that regular exposure to natural environments is associated with significant mental health benefits. The analysis found that spending as little as 120 minutes per week in nature—whether in parks, forests, beaches, or other green spaces—was linked to lower stress hormones, reduced symptoms of anxiety and depression, and improved cognitive function. The benefits appeared to be dose-dependent, with longer and more frequent nature exposure correlating with better outcomes. Urban residents showed the most pronounced improvements, suggesting that nature access may be especially important for those living in cities. Researchers recommend incorporating regular "nature prescriptions" into mental health treatment plans and urban planning strategies.',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Environmental Psychology Journal',
    author: 'Dr. Amanda Rodriguez',
    publishedAt: '2023-06-05T15:45:00Z',
    url: 'https://www.example.com/nature-mental-health',
    category: 'Mental Health',
    tags: ['Nature', 'Mental Health', 'Stress Reduction', 'Wellbeing']
  },
  {
    id: '8',
    title: 'Intermittent Fasting Shows Promise for Metabolic Health',
    summary: 'Research indicates time-restricted eating patterns may improve insulin sensitivity and reduce inflammation.',
    content: 'A series of clinical trials examining intermittent fasting protocols has shown promising results for metabolic health markers. The research, which included several different fasting approaches including time-restricted eating (16:8 method), alternate-day fasting, and the 5:2 diet, found improvements in insulin sensitivity, blood pressure, and inflammatory markers across multiple studies. Participants following time-restricted eating patterns, where all food consumption occurs within an 8-10 hour window, showed particularly consistent benefits even without calorie restriction. Researchers noted that the metabolic benefits appeared to stem partly from alignment with circadian rhythms and partly from the metabolic switch to fat-burning during fasting periods. However, they cautioned that intermittent fasting may not be appropriate for everyone, particularly those with certain medical conditions or a history of disordered eating.',
    image: 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    source: 'Metabolism Research',
    author: 'Dr. David Thompson',
    publishedAt: '2023-05-25T12:10:00Z',
    url: 'https://www.example.com/intermittent-fasting-research',
    category: 'Nutrition',
    tags: ['Intermittent Fasting', 'Metabolism', 'Insulin Sensitivity', 'Nutrition']
  }
];
