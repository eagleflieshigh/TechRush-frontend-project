import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  DestinationCommunity,
  CommunityQuestion,
  CommunityAnswer,
  CommunityChatMessage,
  CommunityActivity,
  TripJournal,
  TabType,
} from '../types';
import { USER_PROFILE, CURATED_ESCAPES } from '../data/mockData';
import { INITIAL_ACTIVITIES } from '../data/activityData';
import { ActivityDiscoverySection } from './ActivityDiscoverySection';
import { TypewriterHeading } from './TypewriterHeading';

interface CommunityViewProps {
  journal: TripJournal;
  onNavigateTab: (tab: TabType) => void;
}

// Initial Rich Pre-Loaded Communities
const INITIAL_COMMUNITIES: DestinationCommunity[] = [
  {
    id: 'comm-goa',
    placeName: 'Goa',
    country: 'India',
    coverImage: 'https://images.unsplash.com/photo-1512789675414-061d3c714990?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Sun-Drenched Coastal Tribe, Beach Cafes & Heritage Shacks',
    membersCount: 1840,
    activeNowCount: 24,
    isJoined: true,
    userTravelStatus: 'Planning Trip',
    tags: ['Beach Shacks', 'Golden Hour', 'Seafood', 'Coastal Vibe'],
    questions: [
      {
        id: 'q-goa-1',
        placeId: 'comm-goa',
        authorName: 'Rohan Mehta',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        authorStatus: 'Currently Travelling',
        date: '3 hours ago',
        title: 'Best peaceful sunset cafe near Palolem with good wifi?',
        details: 'I am working remotely for 2 days from South Goa. Looking for quiet sunset spots with steady wifi and great coffee.',
        category: 'Food & Dining',
        views: 142,
        answers: [
          {
            id: 'a-goa-1',
            authorName: 'Meera Kapoor',
            authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Local Guide',
            date: '2 hours ago',
            content: 'Check out **Ciaran’s Beach Cafe** or **Art Resort Cafe** on the southern end of Palolem. Super calm ambiance, shaded wooden decks, and stable high-speed wifi!',
            upvotes: 18,
            isBestAnswer: true,
          },
          {
            id: 'a-goa-2',
            authorName: 'Carlos Silva',
            authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Currently Travelling',
            date: '1 hour ago',
            content: 'Seconding Art Resort! Also **Dropadi** has amazing fresh coconut smoothies right on the beach front.',
            upvotes: 9,
          },
        ],
      },
      {
        id: 'q-goa-2',
        placeId: 'comm-goa',
        authorName: 'Ananya Sharma',
        authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
        authorStatus: 'Planning Trip',
        date: '1 day ago',
        title: 'Is renting a scooter safe for solo travelers in North Goa?',
        details: 'Planning my trip next month. Are helmets strictly required and is night riding safe between Anjuna and Vagator?',
        category: 'Transport & Passes',
        views: 210,
        answers: [
          {
            id: 'a-goa-3',
            authorName: 'Devraj Nair',
            authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Local Resident',
            date: '18 hours ago',
            content: 'Yes! Scooter rental is very common. Always wear a helmet (police checkpoints are frequent near bridges), carry your valid driving permit, and stick to well-lit main roads after 10 PM.',
            upvotes: 24,
            isBestAnswer: true,
          },
        ],
      },
    ],
    chatMessages: [
      {
        id: 'c-goa-1',
        placeId: 'comm-goa',
        senderName: 'Siddharth V.',
        senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'In Town Now',
        timestamp: '10:15 AM',
        text: 'Morning everyone! Sunset golden hour at Agonda Beach is breathtaking today 🌅',
        photoUrl: 'https://images.unsplash.com/photo-1512789675414-061d3c714990?auto=format&fit=crop&w=600&q=80',
        likes: 5,
        locationTag: 'Agonda Beach, South Goa',
      },
      {
        id: 'c-goa-2',
        placeId: 'comm-goa',
        senderName: 'Priya K.',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'Planning Trip',
        timestamp: '10:22 AM',
        text: 'Anyone up for a seafood dinner around Panjim Fountainhas area tomorrow evening?',
        likes: 2,
      },
      {
        id: 'c-goa-3',
        placeId: 'comm-goa',
        senderName: 'Maya Lin (Local Guide)',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'Local Expert',
        timestamp: '10:28 AM',
        text: 'If you are in Fontainhas, do not miss **Viva Panjim** for authentic Goan Fish Curry Rice and Bebinca dessert! 🍛',
        likes: 8,
        locationTag: 'Fontainhas Heritage Quarter',
      },
    ],
  },
  {
    id: 'comm-kyoto',
    placeName: 'Kyoto',
    country: 'Japan',
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Ancient Temples, Tea Ceremonies & Bamboo Forest Wanderers',
    membersCount: 2310,
    activeNowCount: 31,
    isJoined: true,
    userTravelStatus: 'Travelling Now',
    tags: ['Zen Temples', 'Matcha', 'Gion Alleys', 'Autumn Leaves'],
    questions: [
      {
        id: 'q-kyoto-1',
        placeId: 'comm-kyoto',
        authorName: 'Elena Rostova',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        authorStatus: 'Currently Travelling',
        date: '4 hours ago',
        title: 'What time should I arrive at Fushimi Inari to avoid big tour crowds?',
        details: 'I want to hike up to the inner shrine without feeling rushed by tour groups.',
        category: 'Transport & Passes',
        views: 320,
        answers: [
          {
            id: 'a-kyoto-1',
            authorName: 'Kenji Sato',
            authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Local Resident',
            date: '3 hours ago',
            content: 'Arrive between 6:30 AM and 7:00 AM! The torii gates are completely open 24/7. Once you hike past the first 15 minutes, 90% of the crowds turn back.',
            upvotes: 35,
            isBestAnswer: true,
          },
        ],
      },
    ],
    chatMessages: [
      {
        id: 'c-kyoto-1',
        placeId: 'comm-kyoto',
        senderName: 'Liam Chen',
        senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'In Town Now',
        timestamp: '08:45 AM',
        text: 'Just finished the early morning Arashiyama bamboo path walk! Super serene fog today 🌿',
        photoUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
        likes: 12,
        locationTag: 'Arashiyama Bamboo Grove',
      },
      {
        id: 'c-kyoto-2',
        placeId: 'comm-kyoto',
        senderName: 'Aoi Takahashi',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'Local Expert',
        timestamp: '09:10 AM',
        text: 'Tip for today: Tenryu-ji temple garden lotus ponds are blooming near Arashiyama!',
        likes: 7,
      },
    ],
  },
  {
    id: 'comm-tokyo',
    placeName: 'Tokyo',
    country: 'Japan',
    coverImage: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Neon Sky Decks, Subterranean Ramen Labs & Cyberpunk Nightlife',
    membersCount: 4120,
    activeNowCount: 52,
    isJoined: false,
    tags: ['Cyberpunk', 'Ramen', 'Akihabara', 'Shibuya Sky'],
    questions: [
      {
        id: 'q-tokyo-1',
        placeId: 'comm-tokyo',
        authorName: 'Marcus Wright',
        authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        authorStatus: 'Planning Trip',
        date: '5 hours ago',
        title: 'Suica vs Pasmo card for unlimited Tokyo metro subway travel?',
        details: 'I am landing at Haneda airport next week. Which transit card is easier for Apple Wallet?',
        category: 'Transport & Passes',
        views: 450,
        answers: [
          {
            id: 'a-tokyo-1',
            authorName: 'Yuki Tanaka',
            authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Local Resident',
            date: '4 hours ago',
            content: 'Both work identically on all Tokyo subways, buses, and vending machines! You can add Digital Suica or Pasmo directly in Apple Wallet using a credit card.',
            upvotes: 28,
            isBestAnswer: true,
          },
        ],
      },
    ],
    chatMessages: [
      {
        id: 'c-tokyo-1',
        placeId: 'comm-tokyo',
        senderName: 'Hiroshi N.',
        senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'Local Expert',
        timestamp: '11:00 AM',
        text: 'Omoide Yokocho (Memory Lane) in Shinjuku has incredible yakitori tonight! 🍢',
        likes: 14,
        locationTag: 'Shinjuku, Tokyo',
      },
    ],
  },
  {
    id: 'comm-paris',
    placeName: 'Paris',
    country: 'France',
    coverImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Boulevard Bistro Lovers, Louvre Connoisseurs & Seine Sunset Strollers',
    membersCount: 3100,
    activeNowCount: 19,
    isJoined: false,
    tags: ['Eiffel Tower', 'Croissants', 'Art Museums', 'Montmartre'],
    questions: [
      {
        id: 'q-paris-1',
        placeId: 'comm-paris',
        authorName: 'Sophie Bennett',
        authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
        authorStatus: 'Planning Trip',
        date: '1 day ago',
        title: 'Best authentic patisserie for morning pain au chocolat in Montmartre?',
        details: 'Looking for non-touristy bakeries that bake fresh buttery pastries early in the morning.',
        category: 'Food & Dining',
        views: 290,
        answers: [
          {
            id: 'a-paris-1',
            authorName: 'Antoine Laurent',
            authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Local Resident',
            date: '12 hours ago',
            content: 'Go to **Boulangerie Alexine** on Rue des Abbesses or **Pain Pain**! Get there by 8 AM for warm, flaky pain au chocolat straight out of the stone oven.',
            upvotes: 31,
            isBestAnswer: true,
          },
        ],
      },
    ],
    chatMessages: [
      {
        id: 'c-paris-1',
        placeId: 'comm-paris',
        senderName: 'Claire D.',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'In Town Now',
        timestamp: '02:15 PM',
        text: 'The Seine riverbanks near Notre-Dame have golden hour light right now! Perfect for picnics 🥖🍷',
        likes: 9,
        locationTag: 'Pont Neuf, Paris',
      },
    ],
  },
  {
    id: 'comm-amalfi',
    placeName: 'Amalfi Coast',
    country: 'Italy',
    coverImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Cliffside Lemons, Positano Postcards & Turquoise Boat Cruises',
    membersCount: 1950,
    activeNowCount: 15,
    isJoined: false,
    tags: ['Positano', 'Cliffside', 'Limoncello', 'Mediterranean'],
    questions: [
      {
        id: 'q-amalfi-1',
        placeId: 'comm-amalfi',
        authorName: 'Gianna Rossi',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        authorStatus: 'Currently Travelling',
        date: '2 days ago',
        title: 'SITA bus vs Ferry between Amalfi, Positano, and Sorrento?',
        details: 'Which option is less crowded and offers better coastline views?',
        category: 'Transport & Passes',
        views: 180,
        answers: [
          {
            id: 'a-amalfi-1',
            authorName: 'Matteo Moretti',
            authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
            authorStatus: 'Local Expert',
            date: '1 day ago',
            content: 'Take the **Ferry**! Buses get stuck in narrow mountain cliff traffic. Ferries give stunning open views of Positano’s colorful houses rising from the sea.',
            upvotes: 22,
            isBestAnswer: true,
          },
        ],
      },
    ],
    chatMessages: [
      {
        id: 'c-amalfi-1',
        placeId: 'comm-amalfi',
        senderName: 'Marco P.',
        senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'In Town Now',
        timestamp: '05:30 PM',
        text: 'Sunset limoncello spritz at Franco’s Bar in Positano is unbelievable 🍋🥂',
        likes: 11,
      },
    ],
  },
  {
    id: 'comm-ubud',
    placeName: 'Ubud',
    country: 'Bali, Indonesia',
    coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Rice Terrace Dawn, Bamboo Shacks & Sacred River Sanctuaries',
    membersCount: 2200,
    activeNowCount: 22,
    isJoined: false,
    tags: ['Rice Terraces', 'Bamboo Lodge', 'Organic Cafes', 'Waterfalls'],
    questions: [],
    chatMessages: [],
  },
  {
    id: 'comm-iceland',
    placeName: 'Reykjavik & Ring Road',
    country: 'Iceland',
    coverImage: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1200&q=80',
    tagline: 'Northern Lights Seekers, Volcano Trekkers & Geothermal Baths',
    membersCount: 1680,
    activeNowCount: 11,
    isJoined: false,
    tags: ['Aurora', 'Geothermal Baths', 'Black Sand', 'Glaciers'],
    questions: [],
    chatMessages: [],
  },
];

export const CommunityView: React.FC<CommunityViewProps> = ({
  journal,
  onNavigateTab,
}) => {
  const [communitySection, setCommunitySection] = useState<'activities' | 'communities'>('activities');
  const [activities, setActivities] = useState<CommunityActivity[]>(INITIAL_ACTIVITIES);
  const [communities, setCommunities] = useState<DestinationCommunity[]>(INITIAL_COMMUNITIES);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'all' | 'joined' | 'active'>('all');
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>('comm-goa');
  const [activeHubSubTab, setActiveHubSubTab] = useState<'activities' | 'qa' | 'chat'>('activities');

  // Activity Join Toggle
  const handleJoinToggleActivity = (activityId: string) => {
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id !== activityId) return act;

        const isNowJoined = !act.isJoined;
        const currentParticipants = act.participants || [];

        let updatedParticipants = [...currentParticipants];
        if (isNowJoined) {
          if (!updatedParticipants.some((p) => p.name === USER_PROFILE.name)) {
            updatedParticipants.push({
              name: USER_PROFILE.name,
              avatar: USER_PROFILE.avatar,
            });
          }
        } else {
          updatedParticipants = updatedParticipants.filter((p) => p.name !== USER_PROFILE.name);
        }

        return {
          ...act,
          isJoined: isNowJoined,
          joinedCount: isNowJoined ? act.joinedCount + 1 : Math.max(0, act.joinedCount - 1),
          participants: updatedParticipants,
        };
      })
    );
  };

  // Create New Activity
  const handleCreateNewActivity = (
    newActivityData: Omit<CommunityActivity, 'id' | 'joinedCount' | 'isJoined' | 'participants'>
  ) => {
    const newActivity: CommunityActivity = {
      ...newActivityData,
      id: `act-custom-${Date.now()}`,
      joinedCount: 1,
      isJoined: true,
      participants: [
        {
          name: USER_PROFILE.name,
          avatar: USER_PROFILE.avatar,
        },
      ],
    };

    setActivities((prev) => [newActivity, ...prev]);
  };

  // Q&A State
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isAskModalOpen, setIsAskModalOpen] = useState<boolean>(false);
  const [newQuestionTitle, setNewQuestionTitle] = useState<string>('');
  const [newQuestionCategory, setNewQuestionCategory] = useState<CommunityQuestion['category']>('Food & Dining');
  const [newQuestionDetails, setNewQuestionDetails] = useState<string>('');
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>('q-goa-1');
  const [answerInputText, setAnswerInputText] = useState<Record<string, string>>({});
  const [isAiAnswering, setIsAiAnswering] = useState<string | null>(null);

  // Chatroom State
  const [chatInputText, setChatInputText] = useState<string>('');
  const [chatLocationTag, setChatLocationTag] = useState<string>('');
  const [chatPhotoUrl, setChatPhotoUrl] = useState<string>('');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Ensure user active destination is represented
  useEffect(() => {
    if (journal?.activeLocation || journal?.title) {
      const activeLoc = journal.activeLocation || journal.title;
      const matchingComm = communities.find(
        (c) => c.placeName.toLowerCase().includes(activeLoc.toLowerCase()) || activeLoc.toLowerCase().includes(c.placeName.toLowerCase())
      );
      if (matchingComm) {
        // Auto select matching active community if present
        setSelectedCommunityId(matchingComm.id);
      }
    }
  }, [journal]);

  // Scroll chat to bottom when chat messages change
  useEffect(() => {
    if (activeHubSubTab === 'chat' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [selectedCommunityId, activeHubSubTab, communities]);

  // Selected Community
  const currentComm = communities.find((c) => c.id === selectedCommunityId) || communities[0];

  // Toggle Join
  const handleToggleJoin = (commId: string) => {
    setCommunities((prev) =>
      prev.map((c) =>
        c.id === commId
          ? {
              ...c,
              isJoined: !c.isJoined,
              membersCount: c.isJoined ? c.membersCount - 1 : c.membersCount + 1,
              userTravelStatus: !c.isJoined ? 'Planning Trip' : undefined,
            }
          : c
      )
    );
  };

  // Change Travel Status
  const handleChangeStatus = (commId: string, status: 'Travelling Now' | 'Planning Trip' | 'Interested') => {
    setCommunities((prev) =>
      prev.map((c) =>
        c.id === commId
          ? {
              ...c,
              isJoined: true,
              userTravelStatus: status,
            }
          : c
      )
    );
  };

  // Ask New Question
  const handlePostNewQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionTitle.trim()) return;

    const newQ: CommunityQuestion = {
      id: `q-${Date.now()}`,
      placeId: currentComm.id,
      authorName: USER_PROFILE.name,
      authorAvatar: USER_PROFILE.avatar,
      authorStatus: 'Currently Travelling',
      date: 'Just now',
      title: newQuestionTitle,
      details: newQuestionDetails,
      category: newQuestionCategory,
      answers: [],
      views: 1,
    };

    setCommunities((prev) =>
      prev.map((c) => (c.id === currentComm.id ? { ...c, questions: [newQ, ...c.questions] } : c))
    );

    setNewQuestionTitle('');
    setNewQuestionDetails('');
    setIsAskModalOpen(false);
    setExpandedQuestionId(newQ.id);
  };

  // Answer a Question
  const handlePostAnswer = (qId: string) => {
    const text = answerInputText[qId]?.trim();
    if (!text) return;

    const newAns: CommunityAnswer = {
      id: `ans-${Date.now()}`,
      authorName: USER_PROFILE.name,
      authorAvatar: USER_PROFILE.avatar,
      authorStatus: 'Currently Travelling',
      date: 'Just now',
      content: text,
      upvotes: 1,
    };

    setCommunities((prev) =>
      prev.map((c) =>
        c.id === currentComm.id
          ? {
              ...c,
              questions: c.questions.map((q) => (q.id === qId ? { ...q, answers: [...q.answers, newAns] } : q)),
            }
          : c
      )
    );

    setAnswerInputText((prev) => ({ ...prev, [qId]: '' }));
  };

  // Upvote Answer
  const handleUpvoteAnswer = (qId: string, ansId: string) => {
    setCommunities((prev) =>
      prev.map((c) =>
        c.id === currentComm.id
          ? {
              ...c,
              questions: c.questions.map((q) =>
                q.id === qId
                  ? {
                      ...q,
                      answers: q.answers.map((a) => (a.id === ansId ? { ...a, upvotes: a.upvotes + 1 } : a)),
                    }
                  : q
              ),
            }
          : c
      )
    );
  };

  // Ask AI Local Guide for Answer
  const handleAskAiForAnswer = async (question: CommunityQuestion) => {
    setIsAiAnswering(question.id);
    try {
      const res = await fetch('/api/community/ai-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          placeName: currentComm.placeName,
          questionTitle: question.title,
          questionDetails: question.details,
        }),
      });
      const data = await res.json();
      if (data.answer) {
        const aiAns: CommunityAnswer = {
          id: `ans-ai-${Date.now()}`,
          authorName: data.authorName || 'Maya Lin (Local Ambassador)',
          authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
          authorStatus: 'AI Ambassador',
          date: 'Just now',
          content: data.answer,
          upvotes: 12,
          isBestAnswer: true,
        };

        setCommunities((prev) =>
          prev.map((c) =>
            c.id === currentComm.id
              ? {
                  ...c,
                  questions: c.questions.map((q) => (q.id === question.id ? { ...q, answers: [aiAns, ...q.answers] } : q)),
                }
              : c
          )
        );
      }
    } catch (err) {
      console.error('Error getting AI answer:', err);
    } finally {
      setIsAiAnswering(null);
    }
  };

  // Send Chat Message
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim() && !chatPhotoUrl) return;

    const newMsg: CommunityChatMessage = {
      id: `chat-${Date.now()}`,
      placeId: currentComm.id,
      senderName: USER_PROFILE.name,
      senderAvatar: USER_PROFILE.avatar,
      senderStatus: 'In Town Now',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: chatInputText,
      photoUrl: chatPhotoUrl || undefined,
      locationTag: chatLocationTag || undefined,
      likes: 0,
    };

    setCommunities((prev) =>
      prev.map((c) => (c.id === currentComm.id ? { ...c, chatMessages: [...c.chatMessages, newMsg] } : c))
    );

    setChatInputText('');
    setChatLocationTag('');
    setChatPhotoUrl('');

    // Simulate realistic ambient community response after 2.5s
    setTimeout(() => {
      const simulatedReplies = [
        `Welcome to the ${currentComm.placeName} community chat! Enjoy your journey ✨`,
        `That sounds amazing! Have you explored the local artisan shops near the city center yet?`,
        `Pro tip for ${currentComm.placeName}: Golden hour around 5:30 PM is unbeatable!`,
      ];
      const botMsg: CommunityChatMessage = {
        id: `chat-bot-${Date.now()}`,
        placeId: currentComm.id,
        senderName: 'Maya Lin (Local Guide)',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        senderStatus: 'Local Expert',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: simulatedReplies[Math.floor(Math.random() * simulatedReplies.length)],
        likes: 3,
      };

      setCommunities((prevComms) =>
        prevComms.map((c) => (c.id === currentComm.id ? { ...c, chatMessages: [...c.chatMessages, botMsg] } : c))
      );
    }, 2500);
  };

  // Create & Launch Custom Place Community
  const handleCreateCustomCommunity = (placeNameQuery: string) => {
    const title = placeNameQuery.trim();
    if (!title) return;

    const newCommId = `comm-custom-${Date.now()}`;
    const newComm: DestinationCommunity = {
      id: newCommId,
      placeName: title,
      country: 'Global Expedition Spot',
      coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      tagline: `Community for Travelers & Locals exploring ${title}`,
      membersCount: 12,
      activeNowCount: 3,
      isJoined: true,
      userTravelStatus: 'Planning Trip',
      tags: ['New Spot', 'Exploration', 'Travel Tribe'],
      questions: [
        {
          id: `q-cust-1`,
          placeId: newCommId,
          authorName: 'Community Concierge',
          authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
          authorStatus: 'Local Resident',
          date: 'Just launched',
          title: `Welcome to the ${title} Travel Community! What are your must-visit spots?`,
          details: `Ask questions, share recommendations, or find travel buddies heading to ${title}.`,
          category: 'General',
          views: 15,
          answers: [
            {
              id: 'a-cust-1',
              authorName: 'Maya Lin (Local Guide)',
              authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
              authorStatus: 'AI Ambassador',
              date: 'Just now',
              content: `Excited to welcome you to the **${title}** community! Feel free to post questions about hotel stays, local transport, or signature dishes.`,
              upvotes: 5,
            },
          ],
        },
      ],
      chatMessages: [
        {
          id: `c-cust-1`,
          placeId: newCommId,
          senderName: 'TripNest Concierge',
          senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
          senderStatus: 'AI Concierge',
          timestamp: 'Just now',
          text: `🎉 Welcome to the ${title} live lounge! Say hello to fellow travelers visiting ${title}.`,
          likes: 2,
        },
      ],
    };

    setCommunities([newComm, ...communities]);
    setSelectedCommunityId(newCommId);
    setSearchQuery('');
  };

  // Filter Communities
  const filteredCommunities = communities.filter((c) => {
    const matchesQuery =
      c.placeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    if (filterMode === 'joined') return matchesQuery && c.isJoined;
    if (filterMode === 'active') return matchesQuery && (c.userTravelStatus === 'Travelling Now' || c.activeNowCount > 20);
    return matchesQuery;
  });

  // Filter Questions inside Current Community
  const categoryList: CommunityQuestion['category'][] = [
    'Food & Dining',
    'Transport & Passes',
    'Safety & Stays',
    'Hidden Gems',
    'Meetups & Buddies',
    'General',
  ];

  const filteredQuestions = currentComm.questions.filter((q) => {
    if (selectedCategory === 'All') return true;
    return q.category === selectedCategory;
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f4f1ea] text-[#242e1d] paper-texture pb-28 md:pb-16">
      {/* Ask Question Modal */}
      <AnimatePresence>
        {isAskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#f8f6f0] rounded-3xl p-6 md:p-8 max-w-lg w-full border border-[#c8c1b0] shadow-2xl space-y-6 relative"
            >
              <div className="flex items-center justify-between border-b border-[#c8c1b0]/40 pb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-2xl text-[#4a5d36]">help_outline</span>
                  <h3 className="font-headline-sm text-2xl text-[#242e1d]">
                    Ask {currentComm.placeName} Community
                  </h3>
                </div>
                <button
                  onClick={() => setIsAskModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#eae5d9] hover:bg-[#d8d2c3] flex items-center justify-center font-bold text-xs text-[#242e1d] cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handlePostNewQuestion} className="space-y-4">
                <div>
                  <label className="font-label-caps text-xs font-bold text-[#242e1d] block mb-1">
                    Question Title / Topic
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Best sunset spot or vegetarian food recommendations?"
                    value={newQuestionTitle}
                    onChange={(e) => setNewQuestionTitle(e.target.value)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50"
                  />
                </div>

                <div>
                  <label className="font-label-caps text-xs font-bold text-[#242e1d] block mb-1">
                    Category Tag
                  </label>
                  <select
                    value={newQuestionCategory}
                    onChange={(e) => setNewQuestionCategory(e.target.value as any)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50"
                  >
                    {categoryList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-label-caps text-xs font-bold text-[#242e1d] block mb-1">
                    Question Details & Context
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Add details about your travel dates, budget, or specific preferences so locals and travelers can help you better..."
                    value={newQuestionDetails}
                    onChange={(e) => setNewQuestionDetails(e.target.value)}
                    className="w-full bg-[#f4f1ea] border border-[#c8c1b0] rounded-xl px-4 py-2.5 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#4a5d36]/50"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAskModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-[#c8c1b0] font-label-caps text-xs text-[#242e1d] hover:bg-[#eae5d9] cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#2e3b22] hover:bg-[#3b482b] text-white font-label-caps text-xs font-bold transition-colors cursor-pointer shadow-md"
                  >
                    Post Question
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-[#f4f1ea]/95 backdrop-blur-md border-b border-[#c8c1b0]/50 px-6 lg:px-12 py-4">
        <div className="flex justify-between items-center max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-10 h-10 rounded-2xl bg-[#2e3b22] text-white flex items-center justify-center shadow-md shrink-0 relative overflow-hidden"
            >
              <span className="material-symbols-outlined text-xl text-[#a3b18a]">
                groups
              </span>
            </motion.div>
            <div>
              <TypewriterHeading text="Travel Communities" className="font-headline-sm text-2xl text-[#242e1d]" />
              <p className="font-label-caps text-[10px] text-[#4a5d36] font-semibold tracking-widest uppercase">
                Connect with Locals & Fellow Travelers at Your Destinations
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="bg-[#4a5d36]/10 text-[#3b482b] border border-[#4a5d36]/30 text-[11px] font-label-caps font-bold px-3.5 py-1.5 rounded-full flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#4a5d36] animate-pulse" />
              <span>{communities.filter((c) => c.isJoined).length} Joined Destinations</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-6 lg:px-12 py-8 space-y-8">
        {/* Main Community Mode Switcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#eae5d9]/70 p-2.5 rounded-2xl border border-[#c8c1b0]/80 shadow-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCommunitySection('activities')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-label-caps uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
                communitySection === 'activities'
                  ? 'bg-[#2e3b22] text-white shadow-md'
                  : 'text-[#475438] hover:text-[#1e2715] hover:bg-[#eae4d7]'
              }`}
            >
              <span className="material-symbols-outlined text-base">hiking</span>
              <span>Join an Activity</span>
              <span className="bg-[#a3b18a] text-[#1b2513] text-[10px] font-black px-2 py-0.5 rounded-full">
                {activities.length}
              </span>
            </button>

            <button
              onClick={() => setCommunitySection('communities')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-label-caps uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
                communitySection === 'communities'
                  ? 'bg-[#2e3b22] text-white shadow-md'
                  : 'text-[#475438] hover:text-[#1e2715] hover:bg-[#eae4d7]'
              }`}
            >
              <span className="material-symbols-outlined text-base">groups</span>
              <span>Destination Tribes & Hubs</span>
              <span className="bg-[#4a5d36]/20 text-[#2e3b22] text-[10px] font-bold px-2 py-0.5 rounded-full">
                {communities.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-label-caps text-[#5c6f44] px-2">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4a5d36] animate-pulse" />
              <span>{activities.filter((a) => a.isJoined).length} My Joined Activities</span>
            </span>
          </div>
        </div>

        {communitySection === 'activities' ? (
          <ActivityDiscoverySection
            activities={activities}
            onJoinToggle={handleJoinToggleActivity}
            onCreateActivity={handleCreateNewActivity}
          />
        ) : (
          <>
            {/* Intro Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-gradient-to-r from-[#24301a] via-[#334226] to-[#24301a] text-[#f4f1ea] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden border border-[#5c6f44]/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
        >
          <div className="space-y-2 max-w-2xl relative z-10">
            <span className="bg-[#4a5d36] text-[#f4f1ea] text-[10px] font-label-caps px-3 py-1 rounded-full uppercase tracking-widest font-semibold inline-block shadow-sm">
              🗺️ Destination Communities & Local Hubs
            </span>
            <h2 className="font-headline-md text-2xl md:text-3xl text-white">
              Travel together, ask real questions, chat openly
            </h2>
            <p className="font-body-md text-xs text-white/85 leading-relaxed">
              Search any place you are travelling to or planning to visit. Get added to active destination communities, ask insider questions to local guides, and chat in open live lounges.
            </p>
          </div>

          {/* Quick Active Destination Highlight */}
          {journal?.activeLocation && (
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl relative z-10 shrink-0 w-full md:w-auto">
              <span className="text-[10px] font-label-caps text-[#a3b18a] uppercase font-bold block">
                Current Active Expedition
              </span>
              <div className="font-headline-sm text-base text-white font-bold mt-0.5">
                {journal.activeLocation}
              </div>
              <button
                onClick={() => {
                  const match = communities.find((c) => c.placeName.toLowerCase().includes(journal.activeLocation.toLowerCase()));
                  if (match) setSelectedCommunityId(match.id);
                  else handleCreateCustomCommunity(journal.activeLocation);
                }}
                className="mt-2 text-xs font-label-caps text-white underline hover:text-[#fd8867] cursor-pointer flex items-center gap-1"
              >
                <span>Jump to Community</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* SEARCH & DISCOVER COMMUNITIES BAR */}
        <div className="bg-white rounded-3xl p-6 border border-[#c5c6cc]/30 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-4 top-3 text-[#75777d]">
                search
              </span>
              <input
                type="text"
                placeholder="Search destination communities (e.g., Goa, Tokyo, Paris, Kyoto, Amalfi, Iceland...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#fbf9f4] border border-[#c5c6cc]/40 rounded-2xl pl-12 pr-4 py-2.5 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-3 text-xs text-[#75777d] hover:text-[#050e1c]"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto minimal-scrollbar pb-1">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-4 py-2 rounded-xl font-label-caps text-xs transition-all cursor-pointer border ${
                  filterMode === 'all'
                    ? 'bg-[#050e1c] text-white border-[#050e1c]'
                    : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/40 hover:bg-white'
                }`}
              >
                All Places ({communities.length})
              </button>

              <button
                onClick={() => setFilterMode('joined')}
                className={`px-4 py-2 rounded-xl font-label-caps text-xs transition-all cursor-pointer border ${
                  filterMode === 'joined'
                    ? 'bg-[#050e1c] text-white border-[#050e1c]'
                    : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/40 hover:bg-white'
                }`}
              >
                My Communities ({communities.filter((c) => c.isJoined).length})
              </button>

              <button
                onClick={() => setFilterMode('active')}
                className={`px-4 py-2 rounded-xl font-label-caps text-xs transition-all cursor-pointer border ${
                  filterMode === 'active'
                    ? 'bg-[#050e1c] text-white border-[#050e1c]'
                    : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/40 hover:bg-white'
                }`}
              >
                Active Travelers
              </button>
            </div>
          </div>

          {/* Search Result or No Match Option */}
          {searchQuery.trim() && filteredCommunities.length === 0 && (
            <div className="bg-[#fbf9f4] rounded-2xl p-6 border border-dashed border-[#c5c6cc] text-center space-y-3">
              <span className="material-symbols-outlined text-3xl text-[#9f4125]">add_location_alt</span>
              <h3 className="font-headline-sm text-lg text-[#050e1c]">
                No existing community found for "{searchQuery}"
              </h3>
              <p className="font-body-md text-xs text-[#75777d] max-w-md mx-auto">
                Be the pioneer explorer! Launch a new destination community for {searchQuery} so travelers can ask questions and chat openly.
              </p>
              <button
                onClick={() => handleCreateCustomCommunity(searchQuery)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#9f4125] to-[#fd8867] text-white font-label-caps text-xs font-bold hover:brightness-110 transition-all shadow-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">add_circle</span>
                <span>Launch & Join "{searchQuery}" Community</span>
              </button>
            </div>
          )}

          {/* Horizontal Community Cards Carousel / Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {filteredCommunities.map((comm) => {
              const isSelected = comm.id === selectedCommunityId;
              return (
                <div
                  key={comm.id}
                  onClick={() => setSelectedCommunityId(comm.id)}
                  className={`rounded-2xl border p-3.5 transition-all cursor-pointer group relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#050e1c] text-white border-[#050e1c] shadow-xl ring-2 ring-[#9f4125]'
                      : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/40 hover:border-[#9f4125] hover:bg-white'
                  }`}
                >
                  {/* Thumbnail Image */}
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden mb-3 bg-black/5 border border-black/5">
                    <img
                      src={comm.coverImage}
                      alt={comm.placeName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
                      <span className="bg-black/60 backdrop-blur-md text-white text-[9px] font-label-caps px-2 py-0.5 rounded-full font-bold">
                        {comm.country}
                      </span>
                    </div>
                    {comm.isJoined && (
                      <div className="absolute top-2 right-2 z-10">
                        <span className="bg-[#1f6f63] text-white text-[9px] font-label-caps px-2 py-0.5 rounded-full font-extrabold uppercase shadow-sm">
                          ✓ Joined
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title & Stats */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3
                        className={`font-headline-sm text-lg font-bold truncate ${
                          isSelected ? 'text-white' : 'text-[#050e1c]'
                        }`}
                      >
                        {comm.placeName}
                      </h3>
                      <span
                        className={`text-[10px] font-label-caps font-semibold ${
                          isSelected ? 'text-[#fd8867]' : 'text-[#9f4125]'
                        }`}
                      >
                        🟢 {comm.activeNowCount} in town
                      </span>
                    </div>

                    <p
                      className={`text-xs font-body-md line-clamp-1 ${
                        isSelected ? 'text-white/70' : 'text-[#75777d]'
                      }`}
                    >
                      {comm.tagline}
                    </p>
                  </div>

                  {/* Bottom Action Bar */}
                  <div className="mt-3 pt-2 border-t border-black/10 flex items-center justify-between text-[10px] font-label-caps">
                    <span className={isSelected ? 'text-white/80' : 'text-[#75777d]'}>
                      {comm.membersCount} Members
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleJoin(comm.id);
                      }}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        comm.isJoined
                          ? isSelected
                            ? 'bg-white/20 text-white hover:bg-white/30'
                            : 'bg-black/10 text-[#050e1c] hover:bg-black/20'
                          : 'bg-[#9f4125] text-white hover:bg-[#85341c]'
                      }`}
                    >
                      {comm.isJoined ? 'Leave' : '+ Join'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACTIVE SELECTED COMMUNITY HUB */}
        <div className="bg-white rounded-3xl border border-[#c5c6cc]/30 shadow-xl overflow-hidden space-y-0">
          {/* Hero Banner */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-black">
            <img
              src={currentComm.coverImage}
              alt={currentComm.placeName}
              className="w-full h-full object-cover opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050e1c] via-[#050e1c]/50 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 text-white">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="bg-[#9f4125] text-white text-[10px] font-label-caps px-2.5 py-0.5 rounded-full font-bold uppercase">
                    {currentComm.country}
                  </span>
                  <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-label-caps px-2.5 py-0.5 rounded-full font-semibold">
                    🟢 {currentComm.activeNowCount} Travelers Currently Here
                  </span>
                </div>

                <h2 className="font-headline-md text-3xl sm:text-4xl text-white font-extrabold">
                  {currentComm.placeName} Travel Tribe
                </h2>
                <p className="font-body-md text-xs sm:text-sm text-white/90">
                  {currentComm.tagline}
                </p>
              </div>

              {/* Status & Join Controls */}
              <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
                {currentComm.isJoined && (
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2 px-3 flex items-center gap-2">
                    <span className="text-[10px] font-label-caps text-white/80 uppercase font-bold">
                      Status:
                    </span>
                    <select
                      value={currentComm.userTravelStatus || 'Planning Trip'}
                      onChange={(e) => handleChangeStatus(currentComm.id, e.target.value as any)}
                      className="bg-transparent text-white font-label-caps text-xs font-bold focus:outline-none cursor-pointer"
                    >
                      <option value="Travelling Now" className="text-black">📍 Travelling Now</option>
                      <option value="Planning Trip" className="text-black">🗓️ Planning Trip</option>
                      <option value="Interested" className="text-black">💫 Interested</option>
                    </select>
                  </div>
                )}

                <button
                  onClick={() => handleToggleJoin(currentComm.id)}
                  className={`px-6 py-3 rounded-2xl font-label-caps text-xs font-extrabold transition-all cursor-pointer shadow-lg uppercase ${
                    currentComm.isJoined
                      ? 'bg-white text-[#050e1c] hover:bg-gray-100'
                      : 'bg-[#9f4125] text-white hover:bg-[#85341c]'
                  }`}
                >
                  {currentComm.isJoined ? '✓ Joined Member' : '+ Join Community'}
                </button>
              </div>
            </div>
          </div>

          {/* Hub Sub-Tab Selector (Activities vs Q&A vs Live Lounge Chat) */}
          <div className="bg-[#fbf9f4] border-b border-[#c5c6cc]/30 px-6 py-3 flex items-center justify-between overflow-x-auto minimal-scrollbar gap-2">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveHubSubTab('activities')}
                className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
                  activeHubSubTab === 'activities'
                    ? 'bg-[#2e3b22] text-white border-[#2e3b22] shadow-md'
                    : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:bg-white/80'
                }`}
              >
                <span className="material-symbols-outlined text-base">hiking</span>
                <span>Activities in {currentComm.placeName}</span>
                <span className="bg-[#5c6f44] text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold">
                  {
                    activities.filter((a) =>
                      a.location.toLowerCase().includes(currentComm.placeName.toLowerCase())
                    ).length
                  }
                </span>
              </button>

              <button
                onClick={() => setActiveHubSubTab('qa')}
                className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
                  activeHubSubTab === 'qa'
                    ? 'bg-[#2e3b22] text-white border-[#2e3b22] shadow-md'
                    : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:bg-white/80'
                }`}
              >
                <span className="material-symbols-outlined text-base">help_center</span>
                <span>Ask & Answer Q&A</span>
                <span className="bg-[#9f4125] text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold">
                  {currentComm.questions.length}
                </span>
              </button>

              <button
                onClick={() => setActiveHubSubTab('chat')}
                className={`px-5 py-2.5 rounded-2xl font-label-caps text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
                  activeHubSubTab === 'chat'
                    ? 'bg-[#2e3b22] text-white border-[#2e3b22] shadow-md'
                    : 'bg-white text-[#44474c] border-[#c5c6cc]/30 hover:bg-white/80'
                }`}
              >
                <span className="material-symbols-outlined text-base">forum</span>
                <span>Open Lounge Chat</span>
                <span className="bg-[#1f6f63] text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold animate-pulse">
                  Live
                </span>
              </button>
            </div>

            {activeHubSubTab === 'qa' && (
              <button
                onClick={() => setIsAskModalOpen(true)}
                className="bg-[#9f4125] hover:bg-[#85341c] text-white px-4 py-2 rounded-xl font-label-caps text-xs font-bold transition-colors cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
              >
                <span className="material-symbols-outlined text-base">add_comment</span>
                <span className="hidden sm:inline">Ask Question</span>
              </button>
            )}
          </div>

          {/* HUB SUB TAB 0: DESTINATION ACTIVITIES */}
          {activeHubSubTab === 'activities' && (
            <div className="p-6">
              <ActivityDiscoverySection
                activities={activities}
                onJoinToggle={handleJoinToggleActivity}
                onCreateActivity={handleCreateNewActivity}
                selectedDestinationName={currentComm.placeName}
              />
            </div>
          )}

          {/* HUB SUB TAB 1: Q&A FORUM */}
          {activeHubSubTab === 'qa' && (
            <div className="p-6 space-y-6">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto minimal-scrollbar pb-2">
                <span className="text-xs font-label-caps text-[#75777d] font-bold shrink-0 mr-1">
                  Topic Categories:
                </span>
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-label-caps transition-all cursor-pointer border ${
                    selectedCategory === 'All'
                      ? 'bg-[#050e1c] text-white border-[#050e1c] font-bold'
                      : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/30 hover:bg-white'
                  }`}
                >
                  All
                </button>
                {categoryList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-label-caps transition-all cursor-pointer border ${
                      selectedCategory === cat
                        ? 'bg-[#050e1c] text-white border-[#050e1c] font-bold'
                        : 'bg-[#fbf9f4] text-[#050e1c] border-[#c5c6cc]/30 hover:bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Questions List */}
              {filteredQuestions.length === 0 ? (
                <div className="bg-[#fbf9f4] rounded-2xl p-8 border border-dashed border-[#c5c6cc] text-center space-y-3">
                  <span className="material-symbols-outlined text-3xl text-[#9f4125]">help_center</span>
                  <h3 className="font-headline-sm text-lg text-[#050e1c]">
                    No questions in "{selectedCategory}" category yet
                  </h3>
                  <p className="font-body-md text-xs text-[#75777d]">
                    Be the first to ask a question to {currentComm.placeName} locals and travelers!
                  </p>
                  <button
                    onClick={() => setIsAskModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#050e1c] text-white font-label-caps text-xs font-bold hover:bg-[#9f4125] cursor-pointer"
                  >
                    Ask a Question Now
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuestions.map((q) => {
                    const isExpanded = expandedQuestionId === q.id;
                    return (
                      <div
                        key={q.id}
                        className="bg-[#fbf9f4] rounded-2xl border border-[#c5c6cc]/40 p-5 shadow-xs space-y-4 transition-all hover:border-[#9f4125]/40"
                      >
                        {/* Question Header */}
                        <div
                          onClick={() => setExpandedQuestionId(isExpanded ? null : q.id)}
                          className="flex items-start justify-between gap-4 cursor-pointer"
                        >
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="bg-[#9f4125]/10 text-[#9f4125] text-[10px] font-label-caps font-bold px-2.5 py-0.5 rounded-full border border-[#9f4125]/20">
                                {q.category}
                              </span>
                              <span className="text-[10px] font-label-caps text-[#75777d]">
                                Posted by <strong className="text-[#050e1c]">{q.authorName}</strong> ({q.authorStatus}) • {q.date}
                              </span>
                            </div>

                            <h3 className="font-headline-sm text-lg text-[#050e1c] font-bold hover:text-[#9f4125] transition-colors">
                              {q.title}
                            </h3>

                            {q.details && (
                              <p className="font-body-md text-xs text-[#44474c] line-clamp-2">
                                {q.details}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="bg-white px-3 py-1 rounded-full text-xs font-label-caps font-bold border border-[#c5c6cc]/30 text-[#050e1c] flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm text-[#9f4125]">forum</span>
                              <span>{q.answers.length} Answers</span>
                            </span>
                          </div>
                        </div>

                        {/* Expanded Answers Area */}
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="pt-4 border-t border-[#c5c6cc]/30 space-y-4"
                          >
                            {/* Ask AI Ambassador Button */}
                            <div className="flex items-center justify-between bg-gradient-to-r from-[#050e1c] to-[#1a2d42] text-white p-3.5 rounded-2xl shadow-sm">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#fd8867]">auto_awesome</span>
                                <div>
                                  <span className="font-headline-sm text-xs text-white block">
                                    Instant AI Local Guide Advice
                                  </span>
                                  <span className="text-[10px] text-white/70 block">
                                    Get official local ambassador response generated specifically for this question.
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleAskAiForAnswer(q)}
                                disabled={isAiAnswering === q.id}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#9f4125] to-[#fd8867] hover:brightness-110 text-white font-label-caps text-[11px] font-bold cursor-pointer disabled:opacity-50 shrink-0 shadow-md"
                              >
                                {isAiAnswering === q.id ? 'Asking Local Guide...' : 'Get AI Local Answer'}
                              </button>
                            </div>

                            {/* Answers List */}
                            <div className="space-y-3">
                              {q.answers.map((ans) => (
                                <div
                                  key={ans.id}
                                  className={`p-4 rounded-2xl border ${
                                    ans.isBestAnswer
                                      ? 'bg-white border-[#1f6f63] shadow-md ring-1 ring-[#1f6f63]/30'
                                      : 'bg-white border-[#c5c6cc]/30'
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2.5">
                                      <img
                                        src={ans.authorAvatar}
                                        alt={ans.authorName}
                                        className="w-7 h-7 rounded-full object-cover border border-black/10"
                                      />
                                      <div>
                                        <div className="flex items-center gap-1.5">
                                          <span className="font-headline-sm text-xs font-bold text-[#050e1c]">
                                            {ans.authorName}
                                          </span>
                                          <span
                                            className={`text-[9px] font-label-caps font-bold px-2 py-0.2 rounded-full ${
                                              ans.authorStatus === 'Local Guide' || ans.authorStatus === 'AI Ambassador'
                                                ? 'bg-[#1f6f63] text-white'
                                                : 'bg-[#9f4125]/10 text-[#9f4125]'
                                            }`}
                                          >
                                            {ans.authorStatus}
                                          </span>
                                        </div>
                                        <span className="text-[10px] text-[#75777d] block">{ans.date}</span>
                                      </div>
                                    </div>

                                    <button
                                      onClick={() => handleUpvoteAnswer(q.id, ans.id)}
                                      className="flex items-center gap-1 text-xs font-bold text-[#1f6f63] bg-[#1f6f63]/10 px-2.5 py-1 rounded-full hover:scale-105 transition-transform cursor-pointer"
                                    >
                                      <span>▲</span>
                                      <span>{ans.upvotes}</span>
                                    </button>
                                  </div>

                                  <div className="font-body-md text-xs text-[#050e1c] leading-relaxed pl-9">
                                    {ans.content}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Post Reply Input */}
                            <div className="pt-2 flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Write your answer or local tip for this traveler..."
                                value={answerInputText[q.id] || ''}
                                onChange={(e) =>
                                  setAnswerInputText((prev) => ({ ...prev, [q.id]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handlePostAnswer(q.id);
                                }}
                                className="flex-1 bg-white border border-[#c5c6cc]/40 rounded-xl px-4 py-2 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                              />
                              <button
                                onClick={() => handlePostAnswer(q.id)}
                                className="px-5 py-2 rounded-xl bg-[#050e1c] text-white font-label-caps text-xs font-bold hover:bg-[#9f4125] transition-colors cursor-pointer"
                              >
                                Reply
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* HUB SUB TAB 2: OPEN LIVE LOUNGE CHAT */}
          {activeHubSubTab === 'chat' && (
            <div className="p-6 space-y-4">
              {/* Active Online Members Bar */}
              <div className="bg-[#fbf9f4] border border-[#c5c6cc]/30 rounded-2xl p-3 flex items-center justify-between text-xs font-label-caps">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1f6f63] animate-ping" />
                  <span className="font-bold text-[#050e1c]">
                    Live Lounge Chatroom • {currentComm.placeName}
                  </span>
                </div>
                <span className="text-[#75777d]">
                  🟢 {currentComm.activeNowCount} Travelers & Locals Online
                </span>
              </div>

              {/* Chat Feed Box */}
              <div
                ref={chatScrollRef}
                className="bg-[#fbf9f4] border border-[#c5c6cc]/30 rounded-2xl p-4 h-96 overflow-y-auto minimal-scrollbar space-y-4"
              >
                {currentComm.chatMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-[#75777d] space-y-2">
                    <span className="material-symbols-outlined text-4xl text-[#9f4125]">chat_bubble_outline</span>
                    <p className="font-headline-sm text-base text-[#050e1c]">
                      No messages yet in {currentComm.placeName} lounge.
                    </p>
                    <p className="font-body-md text-xs">
                      Say hi to fellow travelers or ask if anyone wants to grab coffee!
                    </p>
                  </div>
                ) : (
                  currentComm.chatMessages.map((msg) => {
                    const isMe = msg.senderName === USER_PROFILE.name;
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-3 max-w-xl ${isMe ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        <img
                          src={msg.senderAvatar}
                          alt={msg.senderName}
                          className="w-8 h-8 rounded-full object-cover border border-black/10 shrink-0"
                        />

                        <div className={`space-y-1 ${isMe ? 'items-end text-right' : ''}`}>
                          <div className="flex items-center gap-1.5 text-[10px] font-label-caps text-[#75777d]">
                            <strong className="text-[#050e1c]">{msg.senderName}</strong>
                            <span className="bg-[#9f4125]/10 text-[#9f4125] font-bold px-1.5 py-0.2 rounded-full">
                              {msg.senderStatus}
                            </span>
                            <span>• {msg.timestamp}</span>
                          </div>

                          <div
                            className={`p-3.5 rounded-2xl text-xs font-body-md shadow-xs space-y-2 ${
                              isMe
                                ? 'bg-[#050e1c] text-white rounded-tr-none'
                                : 'bg-white text-[#050e1c] border border-[#c5c6cc]/30 rounded-tl-none'
                            }`}
                          >
                            <p className="leading-relaxed">{msg.text}</p>

                            {msg.photoUrl && (
                              <div className="rounded-xl overflow-hidden aspect-[16/10] max-w-xs border border-black/10">
                                <img src={msg.photoUrl} alt="Attached" className="w-full h-full object-cover" />
                              </div>
                            )}

                            {msg.locationTag && (
                              <div
                                className={`text-[10px] font-label-caps font-bold flex items-center gap-1 ${
                                  isMe ? 'text-[#fd8867]' : 'text-[#9f4125]'
                                }`}
                              >
                                📍 <span>{msg.locationTag}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Quick Preset Prompts */}
              <div className="flex items-center gap-2 overflow-x-auto minimal-scrollbar pb-1">
                <span className="text-[10px] font-label-caps text-[#75777d] font-bold shrink-0">
                  Quick Prompts:
                </span>
                {[
                  'Anyone up for a coffee today? ☕',
                  'Best sunset spot recommendations? 🌅',
                  'Just arrived at the destination! ✈️',
                  'Looking for dinner buddies tonight! 🍝',
                ].map((promptText) => (
                  <button
                    key={promptText}
                    onClick={() => setChatInputText(promptText)}
                    className="px-3 py-1 rounded-full bg-[#fbf9f4] border border-[#c5c6cc]/40 text-[11px] font-body-md text-[#050e1c] hover:bg-white cursor-pointer shrink-0"
                  >
                    {promptText}
                  </button>
                ))}
              </div>

              {/* Chat Input Form */}
              <form onSubmit={handleSendChatMessage} className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`Chat openly with travelers in ${currentComm.placeName}...`}
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    className="flex-1 bg-[#fbf9f4] border border-[#c5c6cc]/40 rounded-2xl px-4 py-3 text-xs font-body-md focus:outline-none focus:ring-2 focus:ring-[#9f4125]/50"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-2xl bg-[#050e1c] hover:bg-[#9f4125] text-white font-label-caps text-xs font-bold transition-colors cursor-pointer shadow-md flex items-center gap-1"
                  >
                    <span>Send</span>
                    <span className="material-symbols-outlined text-sm">send</span>
                  </button>
                </div>

                {/* Optional Location Tag and Photo URL toggles */}
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-1 text-[#75777d] flex-1">
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    <input
                      type="text"
                      placeholder="Add Location Tag (optional)"
                      value={chatLocationTag}
                      onChange={(e) => setChatLocationTag(e.target.value)}
                      className="bg-transparent border-b border-[#c5c6cc]/30 py-0.5 text-[11px] font-body-md focus:outline-none w-full"
                    />
                  </div>

                  <div className="flex items-center gap-1 text-[#75777d] flex-1">
                    <span className="material-symbols-outlined text-sm">image</span>
                    <input
                      type="text"
                      placeholder="Photo Image URL (optional)"
                      value={chatPhotoUrl}
                      onChange={(e) => setChatPhotoUrl(e.target.value)}
                      className="bg-transparent border-b border-[#c5c6cc]/30 py-0.5 text-[11px] font-body-md focus:outline-none w-full"
                    />
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
        </>
        )}
      </main>
    </div>
  );
};
