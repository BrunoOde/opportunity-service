/**
 * AWS SNS Service - Implementación para LocalStack (desarrollo) y AWS SNS (producción)
 */
import {
  SNSClient,
  PublishCommand,
  CreateTopicCommand,
} from "@aws-sdk/client-sns";

export class AwsSnsService {
  private static snsClient: SNSClient | null = null;
  private static topicArns: Map<string, string> = new Map();
  private static initialized = false;

  static initialize(): void {
    if (this.initialized && this.snsClient) {
      return;
    }

    const region = process.env.AWS_REGION || "us-east-1";
    const endpoint = process.env.AWS_ENDPOINT_URL;

    const config: any = {
      region,
    };

    if (endpoint) {
      config.endpoint = endpoint;
    }

    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
      config.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      };
    }

    this.snsClient = new SNSClient(config);
    this.initialized = true;
  }

  private static async getTopicArn(topicName: string): Promise<string> {
    if (!this.snsClient) {
      this.initialize();
    }

    if (this.topicArns.has(topicName)) {
      return this.topicArns.get(topicName)!;
    }

    try {
      const createCommand = new CreateTopicCommand({
        Name: topicName,
      });
      const createResponse = await this.snsClient!.send(createCommand);

      if (createResponse.TopicArn) {
        this.topicArns.set(topicName, createResponse.TopicArn);
        console.log(
          `SNS Topic ${topicName} obtenido/creado: ${createResponse.TopicArn}`
        );
        return createResponse.TopicArn;
      }

      throw new Error(`No se pudo obtener el ARN del topic ${topicName}`);
    } catch (error: any) {
      if (
        error.name === "TopicAlreadyExists" ||
        error.Code === "TopicAlreadyExists" ||
        error.message?.includes("already exists")
      ) {
        const region = process.env.AWS_REGION || "us-east-1";
        const accountId = "000000000000";
        const arn = `arn:aws:sns:${region}:${accountId}:${topicName}`;
        this.topicArns.set(topicName, arn);
        console.log(`SNS Topic ${topicName} ya existe, usando ARN: ${arn}`);
        return arn;
      }
      console.error(`Error obteniendo/creando topic ${topicName}:`, error);
      throw error;
    }
  }

  static async publishMessage(
    topicName: string,
    message: any
  ): Promise<void> {
    if (!this.snsClient) {
      this.initialize();
    }

    const topicArn = await this.getTopicArn(topicName);

    const command = new PublishCommand({
      TopicArn: topicArn,
      Message: JSON.stringify(message),
      MessageAttributes: {
        type: {
          DataType: "String",
          StringValue: message.type || "",
        },
      },
    });

    await this.snsClient!.send(command);
  }
}

