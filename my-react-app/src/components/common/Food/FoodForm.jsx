import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { FOOD_CATEGORIES, QUANTITY_UNITS } from '../../utils/constant';
import { toDateTimeLocalValue } from '../../utils/formatDate';
import Button from '../Button';
import Input from '../Input';

export default function FoodForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Submit Donation',
  loading = false,
  isEditing = false,
}) {
  const [form, setForm] = useState({
    foodName: initialValues.foodName || '',
    category: initialValues.category || FOOD_CATEGORIES[0],
    description: initialValues.description || '',
    quantity: initialValues.quantity || '',
    unit: initialValues.unit || QUANTITY_UNITS[0],
    preparationTime: toDateTimeLocalValue(initialValues.preparationTime) || '',
    packingTime: toDateTimeLocalValue(initialValues.packingTime) || '',
    collectionDeadline:
      toDateTimeLocalValue(initialValues.collectionDeadline) || '',
    pickupAddress: initialValues.pickupAddress || '',
    imageUrl: initialValues.imageUrl || '',
    storageInstructions: initialValues.storageInstructions || '',
    isFree: initialValues.isFree !== false,
    pricePerUnit: initialValues.pricePerUnit || '',
    safetyConfirmed: Boolean(initialValues.safetyConfirmed),
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.foodName.trim()) nextErrors.foodName = 'Food name is required';
    if (!form.category) nextErrors.category = 'Category is required';
    if (!form.description.trim())
      nextErrors.description = 'Description is required';
    if (!form.quantity || Number(form.quantity) < 1) {
      nextErrors.quantity = 'Enter a quantity of at least 1';
    }
    if (!form.unit) nextErrors.unit = 'Unit is required';
    if (!form.preparationTime) {
      nextErrors.preparationTime = 'Preparation time is required';
    }
    if (!form.collectionDeadline) {
      nextErrors.collectionDeadline = 'Collection deadline is required';
    } else {
      const deadlineDate = new Date(form.collectionDeadline);
      if (deadlineDate <= new Date()) {
        nextErrors.collectionDeadline =
          'Collection deadline must be in the future';
      } else if (
        form.preparationTime &&
        deadlineDate <= new Date(form.preparationTime)
      ) {
        nextErrors.collectionDeadline =
          'Collection deadline must be after preparation time';
      }
    }
    if (!form.pickupAddress.trim()) {
      nextErrors.pickupAddress = 'Pickup address is required';
    }
    if (!form.isFree && (!form.pricePerUnit || Number(form.pricePerUnit) <= 0)) {
      nextErrors.pricePerUnit = 'Enter a valid price greater than 0';
    }
    if (!isEditing && !form.safetyConfirmed) {
      nextErrors.safetyConfirmed =
        'You must confirm food safety before submitting';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      quantity: Number(form.quantity),
      isFree: Boolean(form.isFree),
      pricePerUnit: form.isFree ? 0 : Number(form.pricePerUnit),
      packingTime: form.packingTime || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
        <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>Food Safety & Quality Guidelines:</strong> Donate only fresh,
          uncontaminated surplus food stored at safe temperatures. Provide
          accurate preparation/packing times and a realistic collection deadline
          so NGOs and volunteers can distribute safely.
        </div>
      </div>

      <div className="form-grid-2">
        <Input
          label="Food Name"
          name="foodName"
          required
          placeholder="e.g., Fresh Vegetable Pulao Trays"
          value={form.foodName}
          onChange={handleChange}
          error={errors.foodName}
        />

        <Input
          label="Food Category"
          name="category"
          as="select"
          required
          options={FOOD_CATEGORIES}
          value={form.category}
          onChange={handleChange}
          error={errors.category}
        />
      </div>

      <Input
        label="Food Description"
        name="description"
        as="textarea"
        rows={3}
        required
        placeholder="Describe ingredients, dietary notes (veg/vegan/allergens), and packaging..."
        value={form.description}
        onChange={handleChange}
        error={errors.description}
      />

      <div className="form-grid-2">
        <Input
          label="Quantity"
          name="quantity"
          type="number"
          min="1"
          required
          placeholder="e.g., 25"
          value={form.quantity}
          onChange={handleChange}
          error={errors.quantity}
        />

        <Input
          label="Quantity Unit"
          name="unit"
          as="select"
          required
          options={QUANTITY_UNITS}
          value={form.unit}
          onChange={handleChange}
          error={errors.unit}
        />
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="isFree-select">
            Pricing Type <span className="form-required">*</span>
          </label>
          <select
            id="isFree-select"
            className="form-control"
            value={form.isFree ? 'free' : 'paid'}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                isFree: e.target.value === 'free',
                pricePerUnit: e.target.value === 'free' ? '' : prev.pricePerUnit,
              }))
            }
          >
            <option value="free">Free Donation (₹0)</option>
            <option value="paid">Subsidized / Paid per unit</option>
          </select>
        </div>

        {!form.isFree && (
          <Input
            label={`Price Per ${form.unit || 'Unit'} (₹)`}
            name="pricePerUnit"
            type="number"
            min="1"
            step="1"
            required
            placeholder="e.g., 50"
            value={form.pricePerUnit}
            onChange={handleChange}
            error={errors.pricePerUnit}
          />
        )}
      </div>

      <div className="form-grid-3">
        <Input
          label="Food Preparation Time"
          name="preparationTime"
          type="datetime-local"
          required
          value={form.preparationTime}
          onChange={handleChange}
          error={errors.preparationTime}
        />

        <Input
          label="Packing Time (Optional)"
          name="packingTime"
          type="datetime-local"
          value={form.packingTime}
          onChange={handleChange}
          error={errors.packingTime}
        />

        <Input
          label="Collection Deadline"
          name="collectionDeadline"
          type="datetime-local"
          required
          value={form.collectionDeadline}
          onChange={handleChange}
          error={errors.collectionDeadline}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Pickup Address"
          name="pickupAddress"
          required
          placeholder="Street address, landmark, loading bay notes"
          value={form.pickupAddress}
          onChange={handleChange}
          error={errors.pickupAddress}
        />

        <Input
          label="Optional Food Image URL"
          name="imageUrl"
          type="url"
          placeholder="https://example.com/food-photo.jpg"
          value={form.imageUrl}
          onChange={handleChange}
          error={errors.imageUrl}
        />
      </div>

      <Input
        label="Storage Instructions"
        name="storageInstructions"
        placeholder="e.g., Keep refrigerated below 5°C; consume within 6 hours"
        value={form.storageInstructions}
        onChange={handleChange}
      />

      {!isEditing && (
        <div className="form-group">
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: '8px',
              border: `1px solid ${
                errors.safetyConfirmed ? 'var(--danger)' : 'var(--border)'
              }`,
              background: '#f8fafc',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              name="safetyConfirmed"
              checked={form.safetyConfirmed}
              onChange={handleChange}
              style={{ marginTop: '3px', width: '16px', height: '16px' }}
            />
            <span style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>
              <strong>I confirm this food is safe to donate.</strong> The
              preparation/packing details and collection deadline provided above
              are accurate, and the food has been stored hygienically.
            </span>
          </label>
          {errors.safetyConfirmed && (
            <span className="form-error">{errors.safetyConfirmed}</span>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
