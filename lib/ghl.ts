const GHL_BASE_URL = "https://rest.gohighlevel.com/v1";

interface GHLContact {
  id: string;
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  tags?: string[];
}

interface CreateContactParams {
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  tags?: string[];
  customFields?: Record<string, string>;
}

export class GHLClient {
  private apiKey: string;
  private locationId: string;

  constructor(apiKey: string, locationId: string) {
    this.apiKey = apiKey;
    this.locationId = locationId;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${GHL_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`GHL API Error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.request(`/locations/${this.locationId}`);
      return true;
    } catch {
      return false;
    }
  }

  async createContact(params: CreateContactParams): Promise<GHLContact> {
    const response = await this.request<{ contact: GHLContact }>("/contacts", {
      method: "POST",
      body: JSON.stringify({
        ...params,
        locationId: this.locationId,
      }),
    });

    return response.contact;
  }

  async findContactByEmail(email: string): Promise<GHLContact | null> {
    try {
      const response = await this.request<{ contacts: GHLContact[] }>(
        `/contacts/lookup?email=${encodeURIComponent(email)}&locationId=${this.locationId}`
      );
      return response.contacts?.[0] || null;
    } catch {
      return null;
    }
  }

  async addTagsToContact(contactId: string, tags: string[]): Promise<void> {
    await this.request(`/contacts/${contactId}/tags`, {
      method: "POST",
      body: JSON.stringify({ tags }),
    });
  }

  async createOrUpdateContact(params: CreateContactParams): Promise<GHLContact> {
    // Try to find existing contact
    const existing = await this.findContactByEmail(params.email);

    if (existing) {
      // Add tags if provided
      if (params.tags && params.tags.length > 0) {
        await this.addTagsToContact(existing.id, params.tags);
      }
      return existing;
    }

    // Create new contact
    return this.createContact(params);
  }

  async triggerWorkflow(workflowId: string, contactId: string): Promise<void> {
    await this.request(`/contacts/${contactId}/workflow/${workflowId}`, {
      method: "POST",
    });
  }
}

export function createGHLClient(apiKey: string, locationId: string): GHLClient {
  return new GHLClient(apiKey, locationId);
}
