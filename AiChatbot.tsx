import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { TripJournal, ChatMessage, ItineraryItem, CurrencyType } from '../types';
import { CURRENCIES } from '../data/mockData';

interface AiChatbotProps {
  journal: TripJournal;
  onUpdateJournal: (updated: TripJournal) => void;
  currency?: CurrencyType;
  setCurrency?: (c: CurrencyType) => void;
}

export const AiChatbot: React.FC<AiChatbotProps> = ({
  journal,
  onUpdateJournal,
  currency = 'USD',
  setCurrency,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(true);

  // Local state for currency, dates and budget selector
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyType>(currency);
  const [startDate, setStartDate] = useState<string>(journal.startDate || '2026-10-12');
  const [endDate, setEndDate] = useState<string>(journal.endDate || '2026-10-18');
  const [budgetUSD, setBudgetUSD] = useState<number>(journal.targetBudgetUSD || 2500);

  // Sync selectedCurrency with prop if provided
  useEffect(() => {
    if (currency) setSelectedCurrency(currency);
  }, [currency]);

  const currConfig = CURRENCIES[selectedCurrency] || CURRENCIES.USD;
  const currSymbol = currConfig.symbol || '$';
  const currRate = currConfig.rateToUSD || 1;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Greetings, explorer! I am your **TripNest AI Concierge**.\n\nTo build your custom itinerary, please select your **preferred currency**, **travel dates**, and **target budget** using the panel above! I'll tailor every recommendation to your schedule and budget limit.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Sync internal dates with journal prop when it changes
  useEffect(() => {
    if (journal.startDate) setStartDate(journal.startDate);
    if (journal.endDate) setEndDate(journal.endDate);
    if (journal.targetBudgetUSD) setBudgetUSD(journal.targetBudgetUSD);
  }, [journal]);

  const calculateDays = () => {
    if (!startDate || !endDate) return 7;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return isNaN(diffDays) || diffDays <= 0 ? 7 : diffDays;
  };

  const handleSaveParameters = () => {
    const daysCount = calculateDays();
    const s = new Date(startDate);
    const e = new Date(endDate);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const formattedDates = `${s.toLocaleDateString('en-US', options)} - ${e.toLocaleDateString('en-US', options)} • ${daysCount} Days`;

    // Generate new days array if needed
    const updatedDays = Array.from({ length: Math.min(daysCount, 14) }, (_, i) => ({
      dayNumber: i + 1,
      title: journal.days[i]?.title || `Day ${i + 1} Discovery`,
    }));

    const updatedJournal: TripJournal = {
      ...journal,
      dates: formattedDates,
      startDate,
      endDate,
      targetBudgetUSD: budgetUSD,
      days: updatedDays,
    };

    onUpdateJournal(updatedJournal);
    setShowConfigPanel(false);
    setToastMessage(`Saved! Travel dates set to ${formattedDates} with budget of $${budgetUSD.toLocaleString()} USD.`);
    setTimeout(() => setToastMessage(null), 3000);

    // Notify AI in chat
    const systemAckMsg: ChatMessage = {
      id: 'ack-' + Date.now(),
      sender: 'ai',
      text: `✅ **Updated Trip Parameters**:\n- **Calendar Dates**: ${formattedDates}\n- **Target Budget**: $${budgetUSD.toLocaleString()} USD\n\nI have updated your itinerary timeline! Ask me to generate a complete day-by-day itinerary tailored to your budget!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, systemAckMsg]);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages,
          currentTripContext: {
            title: journal.title,
            activeLocation: journal.activeLocation,
            dates: journal.dates,
            startDate,
            endDate,
            targetBudgetUSD: budgetUSD,
            currentDay: journal.currentDay,
          },
        }),
      });

      const data = await response.json();
      const replyText = data.reply || "I'm delighted to help you explore. Would you like a daily route plan?";

      let actionData = undefined;
      if (
        text.toLowerCase().includes('activity') ||
        text.toLowerCase().includes('cafe') ||
        text.toLowerCase().includes('itinerary') ||
        text.toLowerCase().includes('spot')
      ) {
        actionData = {
          type: 'add_activity' as const,
          activity: {
            id: 'ai-act-' + Date.now(),
            dayNumber: journal.currentDay || 1,
            time: '16:00',
            title: `AI Recommended Spot (${journal.activeLocation || 'Destination'})`,
            category: 'Sights' as const,
            description: `Curated by TripNest AI for your target budget of $${budgetUSD} USD.`,
            location: journal.activeLocation || journal.title,
            costUSD: Math.round(budgetUSD * 0.05),
          },
        };
      }

      const aiMsg: ChatMessage = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionData,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Error contacting AI chatbot:', err);
      const fallbackMsg: ChatMessage = {
        id: 'ai-err-' + Date.now(),
        sender: 'ai',
        text: `Here is a curated suggestion for **${journal.title}**: Explore local artisan coffee houses and temple precincts around 08:30 AM for quiet photo opportunities before crowds arrive. Estimated cost: $15 USD.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAiActivity = (activity: ItineraryItem) => {
    onUpdateJournal({
      ...journal,
      items: [...journal.items, activity],
    });
    setToastMessage(`Added "${activity.title}" to Day ${activity.dayNumber} itinerary!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const quickPrompts = [
    `📅 Update travel dates & budget`,
    `☕ Top 3 hidden cafes in ${journal.activeLocation || 'this city'}?`,
    `💰 How to allocate my $${budgetUSD} budget?`,
    `✨ Plan Day ${journal.currentDay || 1} evening itinerary`,
  ];

  return (
    <>
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#2c1810] text-[#f5ebe0] px-5 py-3 rounded-2xl shadow-2xl border border-white/20 text-xs font-body-md animate-slide-down flex items-center gap-2">
          <span className="material-symbols-outlined text-[#d98a5b] text-base">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Toggle Launcher Button */}
      {!isOpen && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-[#2e3b22] text-[#f4f1ea] px-5 py-3 rounded-full shadow-2xl border border-[#5c6f44]/40 flex items-center gap-2.5 hover:bg-[#3b482b] transition-all cursor-pointer group"
        >
          <div className="w-7 h-7 rounded-full bg-[#4a5d36] flex items-center justify-center text-white shadow-inner">
            <span className="material-symbols-outlined text-base">auto_awesome</span>
          </div>
          <div className="text-left">
            <span className="font-label-caps text-[10px] text-[#a3b18a] block uppercase font-semibold">
              AI Concierge
            </span>
            <span className="font-body-md text-xs font-semibold">Dates & Budget AI</span>
          </div>
        </motion.button>
      )}

      {/* Chatbot Drawer Modal */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-full max-w-md bg-[#f8f6f0] border border-[#c8c1b0] rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[640px] animate-fade-in-up">
          {/* Header */}
          <div className="bg-[#24301a] text-[#f4f1ea] p-4 flex items-center justify-between border-b border-[#5c6f44]/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#4a5d36] flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-lg text-[#a3b18a]">auto_awesome</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-base text-white">TripNest AI Concierge</h3>
                <span className="text-[10px] font-label-caps text-[#a3b18a] block">
                  {journal.dates || '7 Days'} • Target: {currSymbol}{Math.round(budgetUSD * currRate).toLocaleString()} {selectedCurrency}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowConfigPanel(!showConfigPanel)}
                title="Toggle Dates & Budget Calendar"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  showConfigPanel ? 'bg-[#4a5d36] text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">calendar_month</span>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/70 hover:text-white rounded-full cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
          </div>

          {/* Interactive Dates & Budget Config Panel */}
          {showConfigPanel && (
            <div className="bg-[#eae5d9] border-b border-[#c8c1b0] p-4 space-y-3">
              <div className="flex justify-between items-center text-xs font-label-caps text-[#3b482b] font-semibold">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base text-[#4a5d36]">edit_calendar</span>
                  Currency, Calendar & Budget Setup
                </span>
                <span className="text-[10px] bg-[#4a5d36]/15 text-[#2e3b22] px-2 py-0.5 rounded-full font-bold border border-[#4a5d36]/30">
                  {calculateDays()} Days Trip
                </span>
              </div>

              {/* EARLIER: Select Currency First */}
              <div>
                <label className="block text-[10px] text-[#5a6b47] font-label-caps mb-1 font-bold">
                  1. Select Currency
                </label>
                <select
                  value={selectedCurrency}
                  onChange={(e) => {
                    const newCurr = e.target.value as CurrencyType;
                    setSelectedCurrency(newCurr);
                    if (setCurrency) setCurrency(newCurr);
                  }}
                  className="w-full bg-[#f8f6f0] border border-[#c8c1b0] rounded-xl p-2 text-xs font-body-md font-bold text-[#242e1d] focus:outline-none focus:ring-1 focus:ring-[#4a5d36] cursor-pointer shadow-xs"
                >
                  <option value="USD">USD ($) - United States Dollar</option>
                  <option value="EUR">EUR (€) - Euro</option>
                  <option value="GBP">GBP (£) - British Pound</option>
                  <option value="JPY">JPY (¥) - Japanese Yen</option>
                  <option value="INR">INR (₹) - Indian Rupee</option>
                </select>
              </div>

              {/* Travel Dates */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-[#5a6b47] font-label-caps mb-0.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-[#f8f6f0] border border-[#c8c1b0] rounded-lg p-2 text-xs font-body-md text-[#242e1d] focus:outline-none focus:ring-1 focus:ring-[#4a5d36]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-[#5a6b47] font-label-caps mb-0.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-[#f8f6f0] border border-[#c8c1b0] rounded-lg p-2 text-xs font-body-md text-[#242e1d] focus:outline-none focus:ring-1 focus:ring-[#4a5d36]"
                  />
                </div>
              </div>

              {/* Target Budget in Selected Currency */}
              <div>
                <div className="flex justify-between items-center mb-1 text-[10px] font-label-caps text-[#5a6b47]">
                  <span>2. Target Budget ({selectedCurrency})</span>
                  <span className="font-bold text-[#242e1d]">
                    {currSymbol}{Math.round(budgetUSD * currRate).toLocaleString()} {selectedCurrency}
                  </span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="15000"
                  step="250"
                  value={budgetUSD}
                  onChange={(e) => setBudgetUSD(Number(e.target.value))}
                  className="w-full accent-[#4a5d36] cursor-pointer"
                />
              </div>

              <button
                onClick={handleSaveParameters}
                className="w-full bg-[#2c1810] text-white py-2 rounded-xl text-xs font-label-caps hover:bg-[#8c431f] transition-colors cursor-pointer font-semibold shadow-xs flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">check</span>
                <span>Apply Currency & Budget to AI</span>
              </button>
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs font-body-md leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-[#2c1810] text-white rounded-br-none'
                      : 'bg-white border border-[#d4c3b0] text-[#2c1810] rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Add Suggested Activity Button */}
                  {msg.actionData?.activity && (
                    <div className="mt-2.5 pt-2 border-t border-[#d4c3b0]/40">
                      <button
                        onClick={() => handleAddAiActivity(msg.actionData!.activity!)}
                        className="bg-[#8c431f] text-white px-3 py-1.5 rounded-full text-[10px] font-label-caps hover:bg-[#2c1810] transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
                      >
                        <span className="material-symbols-outlined text-xs">add_task</span>
                        <span>Add Spot to Itinerary</span>
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-[#7a6859] mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#7a6859] p-2 bg-white rounded-2xl w-fit border border-[#d4c3b0] animate-pulse">
                <span className="material-symbols-outlined text-sm animate-spin text-[#8c431f]">
                  sync
                </span>
                <span>AI Concierge is analyzing dates & budget...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 bg-[#eae5d9] border-t border-[#c8c1b0] flex gap-2 overflow-x-auto scrollbar-none">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (prompt.includes('Update travel dates')) {
                    setShowConfigPanel(true);
                  } else {
                    handleSendMessage(prompt);
                  }
                }}
                className="bg-[#f8f6f0] border border-[#c8c1b0] text-[#3b482b] px-3 py-1.5 rounded-full text-[10px] font-label-caps whitespace-nowrap hover:bg-[#2e3b22] hover:text-white transition-all cursor-pointer shadow-2xs"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#f8f6f0] border-t border-[#c8c1b0] flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask in English about dates, budget, cafes, or itineraries..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 bg-[#f4f1ea] border border-[#c8c1b0] rounded-full px-4 py-2 text-xs font-body-md text-[#242e1d] focus:outline-none focus:ring-1 focus:ring-[#4a5d36]"
            />
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="w-9 h-9 bg-[#2e3b22] text-white rounded-full flex items-center justify-center hover:bg-[#3b482b] transition-colors disabled:opacity-40 cursor-pointer shadow-xs"
            >
              <span className="material-symbols-outlined text-base">send</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
};
