export interface Testimonial {
    id?: string; // The ID of the testimonial, typically a string representation of ObjectId
    userId: string; // The ID of the user who created the testimonial (references a User model)
    content: string; // The content of the testimonial (text or feedback)
    rating: number; // The rating given (usually 1 to 5 or another range)
    createdAt: Date; // The date when the testimonial was created
    updatedAt: Date; // The date when the testimonial was last updated
  }