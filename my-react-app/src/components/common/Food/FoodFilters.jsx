import { Search } from 'lucide-react';
import { FOOD_CATEGORIES } from '../../utils/constant';

export default function FoodFilters({
  search = '',
  onSearchChange,
  category = 'All',
  onCategoryChange,
  pricing = 'all',
  onPricingChange,
  location = '',
  onLocationChange,
  minQuantity = '',
  onMinQuantityChange,
  status = 'All',
  onStatusChange,
  statusOptions = [],
  sort = 'deadline_asc',
  onSortChange,
  showLocation = false,
  showQuantity = false,
  showPricing = false,
  showStatus = false,
  showSort = false,
  showCategory = true,
  searchPlaceholder = 'Search by food name...',
}) {
  return (
    <div
      className="card"
      style={{
        marginBottom: '20px',
        padding: '16px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
        alignItems: 'end',
      }}
    >
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label" htmlFor="filter-search">
          Search
        </label>
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 11,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)',
            }}
          />
          <input
            id="filter-search"
            type="text"
            className="form-control"
            style={{ paddingLeft: '34px' }}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>
      </div>

      {showCategory && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-category">
            Category
          </label>
          <select
            id="filter-category"
            className="form-control"
            value={category}
            onChange={(e) => onCategoryChange?.(e.target.value)}
          >
            <option value="All">All Categories</option>
            {FOOD_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      )}

      {showPricing && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-pricing">
            Pricing
          </label>
          <select
            id="filter-pricing"
            className="form-control"
            value={pricing}
            onChange={(e) => onPricingChange?.(e.target.value)}
          >
            <option value="all">All (Free &amp; Paid)</option>
            <option value="free">Free Only</option>
            <option value="paid">Paid / Subsidized Only</option>
          </select>
        </div>
      )}

      {showLocation && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-location">
            Location
          </label>
          <input
            id="filter-location"
            type="text"
            className="form-control"
            placeholder="City, street, or area..."
            value={location}
            onChange={(e) => onLocationChange?.(e.target.value)}
          />
        </div>
      )}

      {showQuantity && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-qty">
            Min Quantity
          </label>
          <input
            id="filter-qty"
            type="number"
            min="1"
            className="form-control"
            placeholder="e.g. 10"
            value={minQuantity}
            onChange={(e) => onMinQuantityChange?.(e.target.value)}
          />
        </div>
      )}

      {showStatus && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-status">
            Status
          </label>
          <select
            id="filter-status"
            className="form-control"
            value={status}
            onChange={(e) => onStatusChange?.(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      )}

      {showSort && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-sort">
            Sort By
          </label>
          <select
            id="filter-sort"
            className="form-control"
            value={sort}
            onChange={(e) => onSortChange?.(e.target.value)}
          >
            <option value="newest">Newest Listed</option>
            <option value="deadline_asc">Expiry: Soonest First</option>
            <option value="deadline_desc">Expiry: Latest First</option>
            <option value="quantity_desc">Quantity: Highest First</option>
          </select>
        </div>
      )}
    </div>
  );
}
