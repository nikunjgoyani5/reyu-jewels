import { Contact, IContact } from "../../models/Contact.model";
import { AppError } from "../../utils/appError";
import { HTTP_STATUS, ErrorCode } from "../../constants/index";
import logger from "../../utils/logger";

import { sendContactUserEmail, sendContactAdminEmail } from "../../utils/mail";

export interface ContactFilters {
  isResolved?: boolean;
  search?: string;
}

export interface ContactPagination {
  page: number;
  limit: number;
}

export interface ContactSort {
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export class ContactService {
  /**
   * Create a new contact request
   */
  static async createContact(contactData: Partial<IContact>): Promise<IContact> {
    logger.info(`Creating new contact request for: ${contactData.email}`);
    try {
      const contact = await Contact.create(contactData);

      // Send email notifications (async, don't await to avoid slowing down response)
      sendContactUserEmail(contact.email, contact.fullName).catch(err => 
        logger.error(`Failed to send contact confirmation email to user ${contact.email}:`, err)
      );
      
      sendContactAdminEmail(contact).catch(err => 
        logger.error(`Failed to send contact notification email to admin:`, err)
      );

      return contact;
    } catch (error) {
      logger.error("Failed to create contact request:", error);
      throw error;
    }
  }

  /**
   * Get all contact requests (Admin)
   */
  static async getAllContacts(
    filters: ContactFilters,
    pagination: ContactPagination,
    sort: ContactSort
  ): Promise<{ contacts: IContact[]; total: number }> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (filters.isResolved !== undefined) {
      query.isResolved = filters.isResolved;
    }

    if (filters.search) {
      query.$or = [
        { fullName: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
        { phoneNo: { $regex: filters.search, $options: "i" } },
        { message: { $regex: filters.search, $options: "i" } },
      ];
    }

    const sortOptions: any = {};
    if (sort.sortBy) {
      sortOptions[sort.sortBy] = sort.sortOrder === "asc" ? 1 : -1;
    } else {
      sortOptions.createdAt = -1;
    }

    const [contacts, total] = await Promise.all([
      Contact.find(query).sort(sortOptions).skip(skip).limit(limit).lean(),
      Contact.countDocuments(query),
    ]);

    return { contacts: contacts as IContact[], total };
  }

  /**
   * Get contact by ID (Admin)
   */
  static async getContactById(id: string): Promise<IContact> {
    const contact = await Contact.findById(id);
    if (!contact) {
      throw new AppError("Contact request not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
    }
    return contact;
  }

  /**
   * Mark contact as resolved/unresolved (Admin)
   */
  static async updateResolveStatus(id: string, isResolved: boolean): Promise<IContact> {
    const contact = await Contact.findByIdAndUpdate(
      id,
      { isResolved },
      { new: true, runValidators: true }
    );
    if (!contact) {
      throw new AppError("Contact request not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
    }
    return contact;
  }
}
