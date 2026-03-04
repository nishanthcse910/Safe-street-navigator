
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Navigation from '@/components/Navigation';
import { Send, Shield, Key, X } from 'lucide-react';
import { chatbotService } from '@/services/chatbotService';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: number;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

const Chatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! 👋 I'm SafeBot, your AI safety assistant. I'm here to help you use SafeStreet effectively and provide safety guidance. How can I assist you today?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [openaiApiKey, setOpenaiApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputText,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputText;
    setInputText('');
    setIsTyping(true);

    try {
      const conversationHistory = messages.slice(-6).map(msg => ({
        role: msg.isBot ? 'assistant' as const : 'user' as const,
        content: msg.text
      }));

      const response = await chatbotService.sendMessage(currentInput, conversationHistory);

      const botResponse: Message = {
        id: messages.length + 2,
        text: response,
        isBot: true,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorResponse: Message = {
        id: messages.length + 2,
        text: "I apologize, but I'm having trouble responding right now. Please try again or ask me about SafeStreet features and safety tips.",
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const setApiKey = () => {
    if (openaiApiKey.trim()) {
      chatbotService.setApiKey(openaiApiKey);
      setShowApiKeyInput(false);
      toast({
        title: "API Key Set",
        description: "SafeBot now has enhanced AI capabilities!",
      });
    }
  };

  const quickPrompts = [
    'How do I report a violation?',
    'Safety tips for women',
    'How to upload evidence?',
    'Emergency procedures',
    'Check route safety'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        <Card className="max-w-4xl mx-auto h-[calc(100vh-8rem)] sm:h-[600px] flex flex-col animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl sm:text-2xl font-bold text-center flex items-center justify-center space-x-2">
              <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              <span>SafeBot Assistant</span>
            </CardTitle>
            <div className="flex justify-between items-center">
              <p className="text-center text-sm sm:text-base text-gray-600 dark:text-gray-300">
                Your 24/7 AI safety companion
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                className="text-xs"
              >
                <Key className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                AI Key
              </Button>
            </div>
            
            {showApiKeyInput && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                    Add your OpenAI API key for enhanced responses:
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowApiKeyInput(false)}
                    className="h-6 w-6 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
                <div className="flex space-x-2">
                  <Input
                    type="password"
                    placeholder="sk-..."
                    value={openaiApiKey}
                    onChange={(e) => setOpenaiApiKey(e.target.value)}
                    className="flex-1 text-sm"
                  />
                  <Button size="sm" onClick={setApiKey} className="text-xs">
                    Set
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>
          
          <CardContent className="flex-1 flex flex-col p-3 sm:p-6">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[80%] p-2 sm:p-3 rounded-lg text-sm ${
                      message.isBot
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                    }`}
                  >
                    {message.isBot && (
                      <div className="flex items-center space-x-2 mb-1">
                        <Shield className="w-3 h-3 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-600">SafeBot</span>
                      </div>
                    )}
                    <p className="whitespace-pre-line">{message.text}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-blue-100 dark:bg-blue-900 p-2 sm:p-3 rounded-lg max-w-[85%] sm:max-w-[80%]">
                    <div className="flex items-center space-x-2 mb-1">
                      <Shield className="w-3 h-3 text-blue-600" />
                      <span className="text-xs font-semibold text-blue-600">SafeBot</span>
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions - Mobile optimized */}
            <div className="mb-3 flex flex-wrap gap-1 sm:gap-2">
              {quickPrompts.map((prompt) => (
                <Button
                  key={prompt}
                  variant="outline"
                  size="sm"
                  onClick={() => setInputText(prompt)}
                  className="text-xs px-2 py-1 h-auto"
                  disabled={isTyping}
                >
                  {prompt}
                </Button>
              ))}
            </div>

            {/* Input Area - Mobile optimized */}
            <div className="flex space-x-2">
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask SafeBot about safety..."
                className="flex-1 text-sm"
                disabled={isTyping}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping}
                className="bg-blue-600 hover:bg-blue-700 px-3"
                size="sm"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Chatbot;
