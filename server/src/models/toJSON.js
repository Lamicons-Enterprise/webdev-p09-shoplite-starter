// Shared toJSON option: send `id` instead of `_id`, hide `__v`.
export const toJSON = {
  transform(doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};
