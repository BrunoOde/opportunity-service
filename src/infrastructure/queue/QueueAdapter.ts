/**
 * Queue Adapter - Abstracción para AWS SQS
 * 
 * Funciona con:
 * - LocalStack (desarrollo): Si hay AWS_ENDPOINT_URL
 * - AWS SQS real (producción): Si hay AWS_REGION sin AWS_ENDPOINT_URL
 */
import { AwsSqsService, QueueMessage } from './AwsSqsService';

export class QueueAdapter {
  /**
   * Envía un mensaje a la cola
   */
  static async sendMessage(
    queueName: string,
    message: Omit<QueueMessage, 'id' | 'timestamp'>
  ): Promise<void> {
    return AwsSqsService.sendMessage(queueName, message);
  }

  /**
   * Recibe mensajes de la cola (polling)
   */
  static async receiveMessages(
    queueName: string,
    maxMessages: number = 1
  ): Promise<QueueMessage[]> {
    return AwsSqsService.receiveMessages(queueName, maxMessages);
  }

  /**
   * Elimina un mensaje de la cola (ack)
   */
  static async deleteMessage(queueName: string, messageId: string): Promise<void> {
    return AwsSqsService.deleteMessage(queueName, messageId);
  }

  /**
   * Obtiene el número aproximado de mensajes en la cola
   */
  static getQueueSize(queueName: string): Promise<number> {
    return AwsSqsService.getQueueSize(queueName);
  }
}
