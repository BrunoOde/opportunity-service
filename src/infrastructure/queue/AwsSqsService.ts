/**
 * AWS SQS Service - Implementación para LocalStack (desarrollo) y AWS SQS (producción)
 * 
 * - Si hay AWS_ENDPOINT_URL → LocalStack (desarrollo)
 * - Si NO hay AWS_ENDPOINT_URL pero hay AWS_REGION → AWS SQS real (producción)
 */
import {
    SQSClient,
    SendMessageCommand,
    ReceiveMessageCommand,
    DeleteMessageCommand,
    GetQueueUrlCommand,
    CreateQueueCommand,
    GetQueueAttributesCommand,
  } from '@aws-sdk/client-sqs';
  
  export interface QueueMessage {
    id: string;
    type: string;
    payload: any;
    timestamp: number;
    version?: number;
    updatedAt?: string;
  }
  
  export class AwsSqsService {
    private static sqsClient: SQSClient | null = null;
    private static queueUrls: Map<string, string> = new Map();
    private static initialized = false;
  
    /**
     * Inicializa el cliente SQS
     */
    static initialize(): void {
      if (this.initialized && this.sqsClient) {
        return;
      }
  
      const region = process.env.AWS_REGION || 'us-east-1';
      const endpoint = process.env.AWS_ENDPOINT_URL; // Para LocalStack
  
      const config: any = {
        region,
      };
  
      // Si hay endpoint (LocalStack), usarlo
      if (endpoint) {
        config.endpoint = endpoint;
        config.forcePathStyle = true; // Necesario para LocalStack
      }
  
      // Credenciales (solo si están definidas, en ECS usar IAM Role)
      if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
        config.credentials = {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        };
      }
  
      this.sqsClient = new SQSClient(config);
      this.initialized = true;
    }
  
    /**
     * Obtiene o crea la URL de una cola (con caché)
     */
    private static async getQueueUrl(queueName: string): Promise<string> {
      if (!this.sqsClient) {
        this.initialize();
      }
  
      // Verificar caché
      if (this.queueUrls.has(queueName)) {
        return this.queueUrls.get(queueName)!;
      }
  
      try {
        // Intentar obtener la URL de la cola existente
        const getUrlCommand = new GetQueueUrlCommand({ QueueName: queueName });
        const response = await this.sqsClient!.send(getUrlCommand);
  
        if (response.QueueUrl) {
          this.queueUrls.set(queueName, response.QueueUrl);
          return response.QueueUrl;
        }
      } catch (error: any) {
        // Si la cola no existe, crearla (útil en desarrollo con LocalStack)
        if (error.name === 'AWS.SimpleQueueService.NonExistentQueue' || error.Code === 'AWS.SimpleQueueService.NonExistentQueue') {
          try {
            const createCommand = new CreateQueueCommand({
              QueueName: queueName,
              Attributes: {
                VisibilityTimeout: '30',
                MessageRetentionPeriod: '345600', // 4 días
              },
            });
            const createResponse = await this.sqsClient!.send(createCommand);
  
            if (createResponse.QueueUrl) {
              this.queueUrls.set(queueName, createResponse.QueueUrl);
              console.log(`Queue ${queueName} creada: ${createResponse.QueueUrl}`);
              return createResponse.QueueUrl;
            }
          } catch (createError) {
            console.error(`Error creando queue ${queueName}:`, createError);
            throw createError;
          }
        }
        throw error;
      }
  
      throw new Error(`Queue ${queueName} not found and could not be created`);
    }
  
    /**
     * Envía un mensaje a la cola
     */
    static async sendMessage(
      queueName: string,
      message: Omit<QueueMessage, 'id' | 'timestamp'>
    ): Promise<void> {
      if (!this.sqsClient) {
        this.initialize();
      }
  
      const queueUrl = await this.getQueueUrl(queueName);
  
      const command = new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(message),
        MessageAttributes: {
          type: {
            DataType: 'String',
            StringValue: message.type,
          },
        },
      });
  
      await this.sqsClient!.send(command);
    }
  
    /**
     * Recibe mensajes de la cola (polling)
     */
    static async receiveMessages(
      queueName: string,
      maxMessages: number = 1
    ): Promise<QueueMessage[]> {
      if (!this.sqsClient) {
        this.initialize();
      }
  
      const queueUrl = await this.getQueueUrl(queueName);
  
      const command = new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: Math.min(maxMessages, 10), // SQS máximo 10
        WaitTimeSeconds: parseInt(process.env.SQS_WAIT_TIME_SECONDS || '20'),
        MessageAttributeNames: ['All'],
        MessageSystemAttributeNames: ['SentTimestamp'],
      });
  
      const response = await this.sqsClient!.send(command);
  
      if (!response.Messages || response.Messages.length === 0) {
        return [];
      }
  
      return response.Messages.map((msg) => {
        let body: any = {};
        try {
          // Cuando SNS envía a SQS, el mensaje viene envuelto en un wrapper
          const snsWrapper = JSON.parse(msg.Body || '{}');
          
          // Si tiene el campo "Message", es un mensaje de SNS
          if (snsWrapper.Message) {
            // El mensaje real está en Message como string JSON
            body = JSON.parse(snsWrapper.Message);
          } else {
            // Si no tiene Message, es un mensaje directo de SQS
            body = snsWrapper;
          }
        } catch (e) {
          // Si no es JSON, usar el body como payload
          body = { payload: msg.Body };
        }

        return {
          id: msg.ReceiptHandle || '', // En SQS, el ReceiptHandle es el ID para delete
          type: body.type || msg.MessageAttributes?.type?.StringValue || '',
          payload: body.payload || body,
          timestamp: parseInt(msg.Attributes?.SentTimestamp || Date.now().toString()),
          version: body.version,
          updatedAt: body.updatedAt,
        };
      });
    }
  
    /**
     * Elimina un mensaje de la cola (ack)
     */
    static async deleteMessage(queueName: string, receiptHandle: string): Promise<void> {
      if (!this.sqsClient) {
        this.initialize();
      }
  
      const queueUrl = await this.getQueueUrl(queueName);
  
      const command = new DeleteMessageCommand({
        QueueUrl: queueUrl,
        ReceiptHandle: receiptHandle,
      });
  
      await this.sqsClient!.send(command);
    }
  
    /**
     * Obtiene el número aproximado de mensajes en la cola
     */
    static async getQueueSize(queueName: string): Promise<number> {
      // Esta funcionalidad requiere GetQueueAttributes
      // Por simplicidad, retornamos 0 (se puede implementar si es necesario)
      return 0;
    }

    /**
     * Obtiene los atributos de una cola (para health checks)
     */
    static async getQueueAttributes(queueName: string): Promise<{
      approximateNumberOfMessages: number;
      approximateNumberOfMessagesNotVisible: number;
      approximateNumberOfMessagesDelayed: number;
      status: "accessible" | "error";
      error?: string;
    }> {
      try {
        if (!this.sqsClient) {
          this.initialize();
        }

        const queueUrl = await this.getQueueUrl(queueName);

        const command = new GetQueueAttributesCommand({
          QueueUrl: queueUrl,
          AttributeNames: [
            "ApproximateNumberOfMessages",
            "ApproximateNumberOfMessagesNotVisible",
            "ApproximateNumberOfMessagesDelayed",
          ],
        });

        const response = await this.sqsClient!.send(command);

        return {
          approximateNumberOfMessages: parseInt(
            response.Attributes?.ApproximateNumberOfMessages || "0"
          ),
          approximateNumberOfMessagesNotVisible: parseInt(
            response.Attributes?.ApproximateNumberOfMessagesNotVisible || "0"
          ),
          approximateNumberOfMessagesDelayed: parseInt(
            response.Attributes?.ApproximateNumberOfMessagesDelayed || "0"
          ),
          status: "accessible",
        };
      } catch (error: any) {
        return {
          approximateNumberOfMessages: 0,
          approximateNumberOfMessagesNotVisible: 0,
          approximateNumberOfMessagesDelayed: 0,
          status: "error",
          error: error.message || "Unknown error",
        };
      }
    }

    /**
     * Limpia todas las colas (solo para testing - no implementado en SQS real)
     */
    static clearAll(): void {
      // No aplica en SQS real - usar PurgeQueue por cola individual si es necesario
      throw new Error('clearAll() no está disponible en AWS SQS. Use PurgeQueue por cola individual.');
    }
  }
  