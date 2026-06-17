// services/savedSearch.service.ts
import { Types } from "mongoose";
import { SavedSearch } from "../../models/SavedSearch.model";

export class SavedSearchService {
  /**
   * Create a new saved search for a user
   * Ensures that the name is unique per user
   */
  public async create(userId: Types.ObjectId, data: any) {
    // Check for duplicate name
    const existingName = await SavedSearch.findOne({ user: userId, name: data.name });
    if (existingName) throw new Error("Saved search name must be unique");

    // Handle default flag
    if (data.isDefault) {
      await SavedSearch.updateMany(
        { user: userId, isDefault: true },
        { isDefault: false }
      );
    }

    const savedSearch = await SavedSearch.create({ user: userId, ...data });
    return savedSearch;
  }

  /**
   * Update an existing saved search
   * Ensures that the name is unique per user
   */
  public async update(userId: Types.ObjectId, id: string, data: any) {
    const existing = await SavedSearch.findOne({ _id: id, user: userId });
    if (!existing) throw new Error("Saved search not found");

    // Name uniqueness check
    if (data.name && data.name !== existing.name) {
      const nameConflict = await SavedSearch.findOne({ 
        user: userId, 
        name: data.name, 
        _id: { $ne: id } 
      });
      if (nameConflict) throw new Error("Saved search name must be unique");
    }

    // Handle default flag
    if (data.isDefault) {
      await SavedSearch.updateMany(
        { user: userId, isDefault: true, _id: { $ne: id } },
        { isDefault: false }
      );
    }

    // Merge filters intelligently
    if (data.filters) {
      existing.filters = {
        ...existing.filters,
        ...Object.keys(data.filters).reduce((acc, key) => {
          const oldVal = existing.filters[key];
          const newVal = data.filters[key];

          // Merge arrays
          if (Array.isArray(oldVal) && Array.isArray(newVal)) {
            acc[key] = Array.from(new Set([...oldVal, ...newVal]));
          }
          // If old value is array but new is single value
          else if (Array.isArray(oldVal) && newVal != null) {
            acc[key] = Array.from(new Set([...oldVal, newVal]));
          }
          // If new value is primitive/number
          else if (newVal != null) {
            acc[key] = newVal;
          }
          return acc;
        }, {} as Record<string, any>)
      };
    }

    // Merge other fields
    if (data.name !== undefined) existing.name = data.name;
    if (data.isDefault !== undefined) existing.isDefault = data.isDefault;

    await existing.save();
    return existing;
  }

  /**
   * List saved searches for a user with pagination
   */
  public async list(
    userId: Types.ObjectId,
    page: number = 1,
    limit: number = 10,
    search?: string
  ) {
    const query: any = { user: userId };
    if (search) query.name = { $regex: search, $options: "i" };

    const savedSearches = await SavedSearch.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await SavedSearch.countDocuments(query);
    return { savedSearches, total, page, limit };
  }

  /**
   * Get a saved search by ID
   */
  public async getById(userId: Types.ObjectId, id: string) {
    const savedSearch = await SavedSearch.findOne({ _id: id, user: userId });
    if (!savedSearch) throw new Error("Saved search not found");
    return savedSearch;
  }

  /**
   * Delete a saved search by ID
   */
  public async delete(userId: Types.ObjectId, id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error("Invalid saved search ID");
    }

    const deleted = await SavedSearch.findOneAndDelete({ _id: id, user: userId });
    if (!deleted) throw new Error("Saved search not found or you are not authorized");

    return { message: "Saved search deleted successfully" };
  }
}