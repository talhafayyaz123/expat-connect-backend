import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const updateUserAge = async () => {
  try {
    // Fetch users with valid DOB
    const users = await prisma.user.findMany({
      where: {
        dob: { not: null },
      },
      select: {
        id: true,
        dob: true,
      },
    });

    // Prepare updates with calculated age
    const updates = users.map((user) => {
      const age = calculateAge(user.dob as Date);
      return prisma.user.update({
        where: { id: user.id },
        data: { age },
      });
    });

    // Run all updates concurrently vWADAJDHASLJKDASDfdasdfasfasddfsadf
    await Promise.all(updates);

    console.log('User ages updated successfully!');
  } catch (error) {
    console.error('Error updating user ages:', error);
  } finally {
    await prisma.$disconnect();
  }
};

// Utility to calculate age
export const calculateAge = (dob: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--; // Adjust if the birthday has not occurred this year yet
  }

  return age;
};
