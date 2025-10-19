import { UserRoleEnum, UserStatus } from "@prisma/client";


export interface IUser {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: UserRoleEnum;
  profession: string;
  promoCode: string;
  status: UserStatus;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  bio: string;
  haveRoom: boolean;
}

export type IUserFilterRequest = {
  name?: string | undefined;
  email?: string | undefined;
  contactNumber?: string | undefined;
  searchTerm?: string | undefined;
  startTravel?: string | undefined;
  endTravel?: string | undefined;
  filterData?: Record<string, any>;
  [key: string]: any; // Add index signature to allow dynamic key access
};
