import { http } from './http';

export async function getLostPets() {
  return http('/api/lost-pets');
}

export async function getLostPetByTagId(tagId) {
  return http(`/api/lost-pets/${encodeURIComponent(tagId)}`);
}

export async function createLostPet(form) {
  const fd = new FormData();
  fd.append('PostType', form.postType ?? 'Lost');
  fd.append('TagId', form.tagId ?? '');
  fd.append('PetType', form.petType ?? '');
  fd.append('PetName', form.petName ?? '');
  fd.append('Gender', form.gender ?? '');
  fd.append('Color', form.color ?? '');
  fd.append('City', form.city ?? '');
  fd.append('Area', form.area ?? '');
  fd.append('Description', form.description ?? '');
  fd.append('ContactPhone', form.contactPhone ?? '');
  fd.append('Reward', form.reward ?? '');
  fd.append('LostDate', form.lostDate ?? '');
  fd.append('AgeMonths', String(form.ageMonths ?? 0));
  fd.append('LastSeen', form.lastSeenAt ?? '');

  const files = Array.isArray(form.images) ? form.images : [];
  files.forEach((file) => fd.append('Images', file));

  return http('/api/lost-pets', {
    method: 'POST',
    body: fd,
  });
}

export async function deleteLostPet(postId) {
  return http(`/api/lost-pets/${postId}`, { method: 'DELETE' });
}
