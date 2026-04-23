import React, { useMemo, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import api from '../../utils/api';

const HelpChatbot = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState(() => [
    { role: 'bot', text: t('chatbot.welcome') }
  ]);

  const faq = useMemo(
    () => [
      {
        id: 'register',
        question: t('chatbot.faq.register.q'),
        answer: t('chatbot.faq.register.a')
      },
      {
        id: 'login',
        question: t('chatbot.faq.login.q'),
        answer: t('chatbot.faq.login.a')
      },
      {
        id: 'addCrop',
        question: t('chatbot.faq.addCrop.q'),
        answer: t('chatbot.faq.addCrop.a')
      },
      {
        id: 'transactions',
        question: t('chatbot.faq.transactions.q'),
        answer: t('chatbot.faq.transactions.a')
      }
    ],
    [t]
  );

  const pushMessage = (role, text) => {
    setMessages((prev) => [...prev, { role, text }]);
  };

  const buildHistory = (currentMessages, latestUserText) => {
    const history = [...currentMessages, { role: 'user', text: latestUserText }]
      .slice(-10)
      .map((msg) => ({
        role: msg.role === 'bot' ? 'assistant' : 'user',
        text: msg.text
      }));

    return history;
  };

  const askAI = async (questionText, baseMessages) => {
    setIsTyping(true);

    try {
      const response = await api.post('/chatbot/help', {
        message: questionText,
        language: i18n.language,
        history: buildHistory(baseMessages, questionText)
      });

      const aiReply = response.data?.reply?.trim();
      pushMessage('bot', aiReply || t('chatbot.fallback'));
    } catch (error) {
      pushMessage('bot', error.response?.data?.message || t('chatbot.serviceError'));
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userText = input.trim();
    if (!userText) {
      pushMessage('bot', t('chatbot.emptyPrompt'));
      return;
    }

    const snapshot = [...messages];
    pushMessage('user', userText);
    setInput('');
    await askAI(userText, snapshot);
  };

  const handleQuickQuestion = async (question) => {
    const snapshot = [...messages];
    pushMessage('user', question);
    await askAI(question, snapshot);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-[110] inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-xl shadow-emerald-900/35 transition hover:scale-105 hover:bg-emerald-800"
        aria-label={t('chatbot.open')}
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-5 z-[110] w-[92vw] max-w-md overflow-hidden rounded-3xl border border-emerald-200 bg-white/95 shadow-[0_24px_70px_rgba(15,23,42,0.22)] backdrop-blur dark:border-emerald-900/50 dark:bg-slate-950/92">
          <div className="flex items-center justify-between bg-emerald-700 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">{t('chatbot.title')}</p>
              <p className="text-xs text-emerald-100">{t('chatbot.subtitle')}</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} className="rounded-lg p-1 hover:bg-white/15">
              <X size={18} />
            </button>
          </div>

          <div className="max-h-[320px] space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((msg, idx) => (
              <div
                key={`${msg.role}-${idx}`}
                className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-6 ${
                  msg.role === 'bot'
                    ? 'bg-emerald-50 text-slate-800 dark:bg-emerald-950/40 dark:text-slate-100'
                    : 'ml-auto bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                }`}
              >
                {msg.text}
              </div>
            ))}

            {isTyping && (
              <div className="max-w-[70%] rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-slate-800 dark:bg-emerald-950/40 dark:text-slate-100">
                {t('chatbot.typing')}
              </div>
            )}
          </div>

          <div className="border-t border-emerald-100 px-4 py-3 dark:border-emerald-900/40">
            <div className="mb-3 flex flex-wrap gap-2">
              {faq.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleQuickQuestion(item.question)}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/35 dark:text-emerald-200"
                >
                  {item.question}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbot.inputPlaceholder')}
                className="h-10"
              />
              <Button type="submit" className="h-10 w-10 p-0" disabled={isTyping}>
                <Send size={16} />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default HelpChatbot;
