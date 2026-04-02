import React from 'react';
import { MenuItem } from '../types';

interface MenuItemProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

const MenuItemComponent: React.FC<MenuItemProps> = ({ item, onAddToCart }) => {
  return (
    <div className={`menu-item ${!item.is_available ? 'unavailable' : ''}`}>
      <h3 className="item-name">{item.name}</h3>
      <p className="item-description">{item.description}</p>
      <div className="item-price">${item.price.toFixed(2)}</div>
      <button
        className="add-to-cart-btn"
        onClick={() => onAddToCart(item)}
        disabled={!item.is_available}
      >
        {item.is_available ? 'Add to Cart' : 'Unavailable'}
      </button>
    </div>
  );
};

export default MenuItemComponent;
