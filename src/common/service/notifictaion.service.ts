import { cert, initializeApp, App } from 'firebase-admin/app';
import { getMessaging, Messaging } from 'firebase-admin/messaging';
import fileData from './firebase.json';


export class NotificationService {
  private client: App
  private messaging: Messaging

  constructor() {
    this.client = initializeApp({
      credential: cert(fileData as any)
    })
    this.messaging = getMessaging(this.client)
  }

  async sendNotification({ token, data }: { token: string, data: { title: string, body: string } }) {
    return await getMessaging(this.client).send({ token, data });
    
  }

  async sendNotifications({ tokens, title, body }: { tokens: string[], title: string, body: string }) {
    let messages = tokens.map((token) => {
      return {
        token,
        notification: {
          body,
          title
        }
      }
    })
   // console.log(messages)
    try {
      return await this.messaging.sendEach(messages)
    } catch (e) {
      console.log(e)
      return
    }
  }
}
export default new NotificationService();