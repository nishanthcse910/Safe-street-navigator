
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class ChatbotService {
  private apiKey: string | null = null;

  setApiKey(key: string) {
    this.apiKey = key;
  }

  async sendMessage(message: string, conversationHistory: ChatMessage[] = []): Promise<string> {
    if (!this.apiKey) {
      return this.getLocalResponse(message);
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4.1-2025-04-14',
          messages: [
            {
              role: 'system',
              content: `You are SafeBot, a helpful AI assistant for the SafeStreet mobile app. SafeStreet is a community-driven safety app that helps users report incidents, check route safety, and stay informed about their surroundings.

Your primary role is to help users with:
1. How to report traffic violations, suspicious activities, harassment, or unsafe areas
2. How to use app features like route analysis, live safety map, and emergency contacts
3. Safety tips for women and general public safety
4. Guidance on uploading evidence (photos/videos) for reports
5. Information about privacy and community guidelines
6. Mobile app usage and navigation

Keep responses concise (under 150 words), helpful, and focused on safety. If asked about unrelated topics, politely redirect the conversation back to safety and app functionality. Always maintain a professional, caring, and supportive tone.`
            },
            ...conversationHistory.slice(-8), // Keep last 8 messages for context
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: 400,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || this.getLocalResponse(message);
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getLocalResponse(message);
    }
  }

  private getLocalResponse(message: string): string {
    const msg = message.toLowerCase();

    // Greetings
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('welcome')) {
      return "Hello! 👋 I'm SafeBot, your personal safety assistant. I'm here to help you navigate SafeStreet and provide safety guidance. How can I assist you today?";
    }

    // How to report incidents
    if ((msg.includes('report') || msg.includes('incident')) && (msg.includes('how') || msg.includes('submit') || msg.includes('violation'))) {
      return "To report an incident in SafeStreet:\n\n📱 Tap 'Submit a Report' on the home screen\n🏷️ Select incident type (Traffic, Harassment, etc.)\n📝 Provide detailed description\n📍 Pin exact location on the map\n📸 Upload photos/videos as evidence\n✅ Submit your report\n\nYour report helps keep our community safer!";
    }

    // Evidence and media
    if (msg.includes('photo') || msg.includes('video') || msg.includes('evidence') || msg.includes('upload') || msg.includes('picture')) {
      return "📸 Adding evidence strengthens your report:\n\n• Photos: Clear images of the incident\n• Videos: Relevant footage (safety first!)\n• Multiple files supported\n\n💡 Tips:\n- Ensure good lighting and clarity\n- Capture relevant details\n- Your privacy is protected\n\nEvidence helps authorities and the community understand situations better.";
    }

    // Women's safety
    if (msg.includes('women') || msg.includes('harassment') || msg.includes('female') || msg.includes('girl')) {
      return "👩 SafeStreet prioritizes women's safety:\n\n🚨 Report harassment immediately\n📍 Check route safety before traveling\n📞 Quick access to emergency contacts\n🗺️ Avoid areas marked as unsafe\n\n💡 Safety tips:\n• Trust your instincts\n• Stay in well-lit areas\n• Share location with trusted contacts\n• Report to help other women";
    }

    // Route safety
    if (msg.includes('route') || msg.includes('path') || msg.includes('travel') || msg.includes('safe') && msg.includes('way')) {
      return "🛣️ Check route safety:\n\n1. Tap 'View Risk in Path' on home screen\n2. Enter start and destination points\n3. Review safety analysis and risk levels\n4. Consider alternative routes if needed\n\nThe app analyzes community reports to help you make informed travel decisions. Stay safe! 🛡️";
    }

    // Emergency help
    if (msg.includes('emergency') || msg.includes('help') || msg.includes('urgent') || msg.includes('danger')) {
      return "🚨 For emergencies:\n\n📞 Call local emergency services immediately (911)\n📱 Use 'Emergency Contacts' in the app for quick access\n📍 Share your location with trusted contacts\n\n⚠️ If in immediate danger, prioritize your safety and call emergency services first. The app's emergency features are for quick access to help.";
    }

    // App features
    if (msg.includes('feature') || msg.includes('use') || msg.includes('navigate') || msg.includes('app')) {
      return "📱 SafeStreet main features:\n\n🚨 Submit Reports - Document incidents\n🗺️ Live Safety Map - Real-time safety data\n🛣️ Route Analysis - Check path safety\n📞 Emergency Contacts - Quick help access\n💬 SafeBot (me!) - 24/7 assistance\n\nNeed help with a specific feature? Just ask! 😊";
    }

    // Privacy and data
    if (msg.includes('privacy') || msg.includes('data') || msg.includes('anonymous') || msg.includes('safe')) {
      return "🔒 Your privacy matters:\n\n✅ Reports can be submitted anonymously\n🛡️ Personal data is encrypted and protected\n👥 Only necessary location data is shared\n🚫 No personal info required for basic features\n\nWe're committed to keeping you safe while protecting your privacy.";
    }

    // Off-topic redirect
    if (msg.includes('weather') || msg.includes('news') || msg.includes('sports') || 
        msg.includes('music') || msg.includes('food') || msg.includes('movie') ||
        msg.includes('politics') || msg.includes('game')) {
      return "I'm focused on keeping you safe! 🛡️ While I'd love to chat about other topics, I'm here to help with SafeStreet features and safety guidance. \n\nIs there anything safety-related I can help you with today? 😊";
    }

    // Default helpful response
    return "I'm here to help with SafeStreet! 🛡️ I can assist with:\n\n📱 App features and navigation\n🚨 How to report incidents\n👩 Women's safety tips\n🛣️ Route safety analysis\n🚨 Emergency procedures\n\nWhat would you like to know more about? Feel free to ask! 😊";
  }
}

export const chatbotService = new ChatbotService();
