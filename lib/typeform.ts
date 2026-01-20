const TYPEFORM_BASE_URL = "https://api.typeform.com";

interface TypeformForm {
  id: string;
  title: string;
  theme: {
    href: string;
  };
  _links: {
    display: string;
  };
}

interface TypeformResponse {
  response_id: string;
  submitted_at: string;
  answers: TypeformAnswer[];
}

interface TypeformAnswer {
  field: {
    id: string;
    ref: string;
    type: string;
  };
  type: string;
  text?: string;
  email?: string;
  phone_number?: string;
  number?: number;
  boolean?: boolean;
  choice?: {
    label: string;
  };
  choices?: {
    labels: string[];
  };
}

export class TypeformClient {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${TYPEFORM_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Typeform API Error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.request("/me");
      return true;
    } catch {
      return false;
    }
  }

  async listForms(): Promise<TypeformForm[]> {
    const response = await this.request<{ items: TypeformForm[] }>("/forms");
    return response.items;
  }

  async getForm(formId: string): Promise<TypeformForm> {
    return this.request<TypeformForm>(`/forms/${formId}`);
  }

  async getResponse(formId: string, responseId: string): Promise<TypeformResponse> {
    const response = await this.request<{ items: TypeformResponse[] }>(
      `/forms/${formId}/responses?included_response_ids=${responseId}`
    );
    return response.items[0];
  }

  getEmbedUrl(formId: string): string {
    return `https://form.typeform.com/to/${formId}`;
  }
}

export function createTypeformClient(accessToken: string): TypeformClient {
  return new TypeformClient(accessToken);
}

export function parseTypeformAnswers(
  answers: TypeformAnswer[]
): Record<string, unknown> {
  const parsed: Record<string, unknown> = {};

  for (const answer of answers) {
    const key = answer.field.ref || answer.field.id;

    switch (answer.type) {
      case "text":
        parsed[key] = answer.text;
        break;
      case "email":
        parsed[key] = answer.email;
        break;
      case "phone_number":
        parsed[key] = answer.phone_number;
        break;
      case "number":
        parsed[key] = answer.number;
        break;
      case "boolean":
        parsed[key] = answer.boolean;
        break;
      case "choice":
        parsed[key] = answer.choice?.label;
        break;
      case "choices":
        parsed[key] = answer.choices?.labels;
        break;
      default:
        parsed[key] = answer;
    }
  }

  return parsed;
}
