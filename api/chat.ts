import { createMessage, createNotification, listMessages } from './mockData';

const wait = (duration = 350) => new Promise((resolve) => setTimeout(resolve, duration));

const cannedReplies = [
  'That works for me.',
  'Sounds good. I will confirm shortly.',
  'Perfect, thanks for the quick reply.',
  'Nice, I can meet you at the pickup point.',
];

export const chatApi = {
  getConversation: async (currentUserId: string, participantId: string) => {
    await wait();
    return listMessages(currentUserId, participantId);
  },

  sendMessage: async (currentUserId: string, participantId: string, text: string) => {
    await wait(180);
    return createMessage(currentUserId, participantId, text);
  },

  createAutomatedReply: async (currentUserId: string, participantId: string, participantName: string) => {
    await wait(900);

    const reply = createMessage(
      participantId,
      currentUserId,
      cannedReplies[Math.floor(Math.random() * cannedReplies.length)]
    );

    createNotification(currentUserId, {
      actor: {
        id: participantId,
        fullName: participantName,
        email: `${participantId}@routeshare.app`,
      },
      title: `${participantName} sent you a message`,
      body: reply.text,
      type: 'message',
    });

    return reply;
  },
};
