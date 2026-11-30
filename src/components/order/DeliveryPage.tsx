import { useNavigate } from 'react-router-dom';
import { testMenu } from '../../data/menu';
import { useCart } from '../../features/cart/CartContext';
import { CartEmpty } from '../cart/CartEmpty';
import { OrderFlow } from './OrderFlow';

export function DeliveryPage() {
  const { itemCount } = useCart();
  const navigate = useNavigate();
  return (
    <section className="cart-page" aria-labelledby="order-title">
      <header className="cart-head">
        <div>
          <h1 id="order-title">Buyurtma</h1>
          {testMenu && itemCount === 0 && <p>Test menyu · {testMenu.restaurant.name}</p>}
        </div>
      </header>
      {itemCount > 0 ? <OrderFlow onBack={() => navigate('/cart')} /> : <CartEmpty />}
    </section>
  );
}
