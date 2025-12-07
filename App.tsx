import React, { useState, useEffect, useMemo } from 'react';
import { Icons, Button, Layout, Header, Card, Input, Select } from './components/UI';
import { db } from './services/db';
import { 
  Product, CartItem, Client, Order, Screen, OrderStatus, 
  PaymentMethod, RecurrenceType 
} from './types';
import { ShoppingCart, MapPin, Search, Plus, Minus, Trash2, Home, Package, Users, Settings, LogOut, CheckCircle, Clock } from 'lucide-react';

// --- Helper Components for Specific Views ---

// 1. Welcome Screen
const WelcomeScreen = ({ onStart, onAdmin }: { onStart: () => void, onAdmin: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-primary to-background text-center">
    <div className="bg-white p-8 rounded-[2rem] shadow-xl mb-8 transform hover:scale-105 transition-transform duration-300">
      {/* 
         TO REPLACE LOGO: Change the src URL below to your specific logo image URL.
         Ex: src="/assets/logo.png" or a hosted URL.
      */}
      <img 
        src="https://cdn-icons-png.flaticon.com/512/616/616490.png" 
        alt="Logo App do Ovo" 
        className="w-32 h-32 object-contain"
      />
    </div>
    <h1 className="text-4xl font-extrabold text-secondary mb-2 tracking-tight">App do Ovo</h1>
    <p className="text-gray-700 font-medium text-lg mb-12 max-w-xs mx-auto">Ovos frescos da granja direto para sua mesa.</p>
    
    <div className="w-full max-w-xs space-y-4">
      <Button fullWidth onClick={onStart} className="text-lg shadow-lg py-4">
        Ver Ovos e Promoções
      </Button>
      <button onClick={onAdmin} className="text-sm text-secondary font-semibold underline mt-8 hover:text-secondary/80 transition-colors">
        Sou o vendedor (Admin)
      </button>
    </div>
  </div>
);

// 2. Catalog Screen
const CatalogScreen = ({ 
  cartCount, 
  onGoToCart, 
  onAddToCart,
  onBack
}: { 
  cartCount: number, 
  onGoToCart: () => void, 
  onAddToCart: (p: Product) => void,
  onBack: () => void
}) => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    setProducts(db.getProducts().filter(p => p.active));
  }, []);

  return (
    <Layout>
      <Header 
        title="Nossos Ovos" 
        onBack={onBack}
        rightAction={
          <button onClick={onGoToCart} className="relative p-2">
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-secondary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        }
      />
      <div className="p-4 grid gap-4 pb-24">
        {products.map(product => (
          <Card key={product.id} className="flex flex-row gap-4 items-center transform transition-all active:scale-[0.98]">
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-24 h-24 object-cover rounded-lg bg-gray-100 shadow-sm" 
            />
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 leading-tight">{product.name}</h3>
              <p className="text-xs text-gray-500 mb-2 mt-1 line-clamp-2">{product.description}</p>
              <div className="flex flex-wrap gap-1 mb-2">
                 <span className="text-[10px] uppercase font-bold tracking-wider bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">
                  {product.type}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {product.quantityPerPackage} un
                </span>
              </div>
              
              <div className="flex items-center justify-between mt-1">
                <span className="font-bold text-secondary text-xl">
                  R$ {product.price.toFixed(2).replace('.', ',')}
                </span>
                <button 
                  onClick={() => onAddToCart(product)}
                  className="bg-primary text-secondary p-2 rounded-full hover:bg-yellow-400 shadow-sm active:shadow-inner"
                >
                  <Plus size={20} strokeWidth={3} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-sm border-t border-gray-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-10">
          <Button fullWidth onClick={onGoToCart} className="shadow-lg">
            Ir para o Carrinho ({cartCount} itens)
          </Button>
        </div>
      )}
    </Layout>
  );
};

// 3. Cart Screen
const CartScreen = ({ 
  cart, 
  onUpdateQty, 
  onCheckout, 
  onBack 
}: { 
  cart: CartItem[], 
  onUpdateQty: (id: string, delta: number) => void, 
  onCheckout: () => void,
  onBack: () => void
}) => {
  const deliveryFee = 5.00;
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const total = subtotal + deliveryFee;

  return (
    <Layout>
      <Header title="Seu Carrinho" onBack={onBack} />
      <div className="p-4 pb-32">
        {cart.length === 0 ? (
          <div className="text-center py-20 text-gray-400 flex flex-col items-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
               <ShoppingCart size={32} className="opacity-50" />
            </div>
            <p className="font-medium">Seu carrinho está vazio.</p>
            <p className="text-sm mt-2 max-w-[200px]">Adicione ovos fresquinhos para continuar.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.map(item => (
              <Card key={item.product.id} className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-gray-800">{item.product.name}</h4>
                  <p className="text-sm text-gray-500">R$ {item.product.price.toFixed(2)} un</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => onUpdateQty(item.product.id, -1)} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg active:bg-gray-200">
                    {item.quantity === 1 ? <Trash2 size={16} className="text-red-500" /> : <Minus size={16} />}
                  </button>
                  <span className="font-bold w-6 text-center text-lg">{item.quantity}</span>
                  <button onClick={() => onUpdateQty(item.product.id, 1)} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg active:bg-gray-200">
                    <Plus size={16} />
                  </button>
                </div>
              </Card>
            ))}
            
            <Card className="mt-8 bg-gray-50 border-none">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Taxa de Entrega</span>
                  <span className="font-semibold">R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-xl text-secondary mt-2">
                  <span>Total</span>
                  <span>R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>

      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <Button fullWidth onClick={onCheckout} className="shadow-lg">
            Continuar Compra
          </Button>
        </div>
      )}
    </Layout>
  );
};

// 4. Client Data Screen
const CheckoutDataScreen = ({ 
  initialData, 
  onSubmit, 
  onBack 
}: { 
  initialData: Client | null, 
  onSubmit: (data: Client) => void,
  onBack: () => void
}) => {
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '',
    phone: '',
    address: {
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      zipCode: '',
      reference: '',
    },
    ...initialData,
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      address: { ...prev.address!, [field]: value }
    }));
  };

  const handleSubmit = () => {
    // Basic validation
    if (!formData.name || !formData.phone || !formData.address?.street) {
      alert("Por favor, preencha os campos obrigatórios (Nome, Celular, Endereço).");
      return;
    }
    onSubmit(formData as Client);
  };

  const handleGeolocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        handleAddressChange('reference', `Próx. GPS: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
      }, (error) => {
        alert("Erro ao obter localização. Digite manualmente.");
      });
    } else {
      alert("Geolocalização não suportada.");
    }
  };

  return (
    <Layout>
      <Header title="Seus Dados" onBack={onBack} />
      <div className="p-4 pb-24">
        <Card className="mb-4">
          <h3 className="font-bold mb-3 text-secondary flex items-center gap-2">
            <Users size={18} />
            Quem vai receber?
          </h3>
          <Input 
            label="Nome Completo" 
            placeholder="Ex: Maria Silva" 
            value={formData.name} 
            onChange={(e) => handleChange('name', e.target.value)}
          />
          <Input 
            label="Celular (WhatsApp)" 
            type="tel"
            placeholder="(00) 00000-0000" 
            value={formData.phone} 
            onChange={(e) => handleChange('phone', e.target.value)}
          />
        </Card>

        <Card>
          <div className="flex justify-between items-center mb-3">
             <h3 className="font-bold text-secondary flex items-center gap-2">
                <MapPin size={18} />
                Onde entregar?
             </h3>
             <button onClick={handleGeolocation} className="text-primary text-sm font-bold flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-md hover:bg-yellow-100">
               <MapPin size={14} /> Usar GPS
             </button>
          </div>
          <div className="flex gap-2">
            <div className="flex-grow">
               <Input 
                label="Rua" 
                placeholder="Nome da rua" 
                value={formData.address?.street} 
                onChange={(e) => handleAddressChange('street', e.target.value)}
              />
            </div>
            <div className="w-24">
               <Input 
                label="Número" 
                placeholder="123" 
                value={formData.address?.number} 
                onChange={(e) => handleAddressChange('number', e.target.value)}
              />
            </div>
          </div>
          <Input 
            label="Bairro" 
            placeholder="Centro" 
            value={formData.address?.neighborhood} 
            onChange={(e) => handleAddressChange('neighborhood', e.target.value)}
          />
          <div className="flex gap-2">
             <Input 
              label="Cidade" 
              placeholder="Cidade" 
              value={formData.address?.city} 
              onChange={(e) => handleAddressChange('city', e.target.value)}
            />
            <Input 
              label="CEP" 
              placeholder="00000-000" 
              value={formData.address?.zipCode} 
              onChange={(e) => handleAddressChange('zipCode', e.target.value)}
            />
          </div>
          <Input 
            label="Ponto de Referência" 
            placeholder="Ex: Próximo ao mercado..." 
            value={formData.address?.reference} 
            onChange={(e) => handleAddressChange('reference', e.target.value)}
          />
        </Card>
      </div>
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <Button fullWidth onClick={handleSubmit} className="shadow-lg">
          Escolher Pagamento
        </Button>
      </div>
    </Layout>
  );
};

// 5. Payment Screen
const CheckoutPaymentScreen = ({ 
  total, 
  onFinish, 
  onBack 
}: { 
  total: number, 
  onFinish: (method: PaymentMethod, change: number | undefined, recurrence: RecurrenceType) => void,
  onBack: () => void
}) => {
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.PIX);
  const [change, setChange] = useState<string>('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>(RecurrenceType.NONE);

  const handleFinish = () => {
    let changeVal = undefined;
    if (method === PaymentMethod.CASH && change) {
      changeVal = parseFloat(change);
      if (isNaN(changeVal)) changeVal = undefined;
    }
    onFinish(method, changeVal, recurrence);
  };

  return (
    <Layout>
      <Header title="Pagamento" onBack={onBack} />
      <div className="p-4 space-y-4">
        <Card>
          <h3 className="font-bold mb-4 text-secondary text-lg">Como deseja pagar?</h3>
          <div className="space-y-3">
            {[PaymentMethod.PIX, PaymentMethod.CASH, PaymentMethod.CARD].map(m => (
              <label key={m} className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-colors ${method === m ? 'border-primary bg-yellow-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${method === m ? 'border-primary' : 'border-gray-300'}`}>
                    {method === m && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </div>
                <input 
                  type="radio" 
                  name="payment" 
                  value={m} 
                  checked={method === m} 
                  onChange={() => setMethod(m)} 
                  className="hidden"
                />
                <span className="font-semibold text-gray-800">{m}</span>
              </label>
            ))}
          </div>

          {method === PaymentMethod.CASH && (
            <div className="mt-4 animate-fadeIn p-4 bg-gray-50 rounded-lg border border-gray-100">
              <Input 
                label="Precisa de troco para quanto?" 
                type="number" 
                placeholder="Ex: 50.00" 
                value={change}
                onChange={(e) => setChange(e.target.value)}
                className="bg-white"
              />
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-bold mb-2 text-secondary">Assinatura de Ovos (Opcional)</h3>
          <p className="text-sm text-gray-500 mb-4">Receba esse mesmo pedido automaticamente e nunca fique sem ovos.</p>
          <Select 
            value={recurrence} 
            onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
          >
            <option value={RecurrenceType.NONE}>Não quero assinar (apenas hoje)</option>
            <option value={RecurrenceType.WEEKLY}>Toda Semana</option>
            <option value={RecurrenceType.BIWEEKLY}>A cada 15 dias</option>
            <option value={RecurrenceType.MONTHLY}>Uma vez por mês</option>
          </Select>
        </Card>

        <Card className="bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/20">
          <div className="flex justify-between items-center text-lg font-bold text-secondary">
            <span>Total a Pagar</span>
            <span className="text-2xl">R$ {total.toFixed(2).replace('.', ',')}</span>
          </div>
        </Card>

        <Button fullWidth onClick={handleFinish} className="mt-4 shadow-lg py-4 text-lg">
          Finalizar Pedido
        </Button>
      </div>
    </Layout>
  );
};

// 6. Confirmation Screen
const ConfirmationScreen = ({ order, onTrack, onHome }: { order: Order | null, onTrack: () => void, onHome: () => void }) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-white">
    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
      <CheckCircle size={64} className="text-green-600" />
    </div>
    <h1 className="text-2xl font-bold text-secondary mb-2">Pedido Recebido!</h1>
    <p className="text-gray-600 mb-8 max-w-xs mx-auto">Obrigado pela preferência. Já estamos separando seus ovos com carinho.</p>
    
    <Card className="w-full max-w-sm mb-8 text-left bg-gray-50 border-gray-100">
      <div className="flex justify-between items-center mb-2">
         <p className="text-sm text-gray-500">Número do Pedido</p>
         <p className="text-xl font-bold text-gray-800">#{order?.id.slice(0, 8)}</p>
      </div>
      <div className="border-t border-gray-200 my-2"></div>
      <p className="text-sm text-gray-500 mb-1">Previsão de Entrega</p>
      <p className="font-semibold flex items-center gap-2 text-primary-dark">
        <Clock size={18} /> Até 60 minutos
      </p>
    </Card>

    <div className="w-full max-w-sm space-y-3">
      <Button fullWidth onClick={onTrack} variant="secondary">
        Acompanhar Entrega
      </Button>
      <Button fullWidth onClick={onHome} variant="outline">
        Voltar ao Início
      </Button>
    </div>
  </div>
);

// 7. Tracking Screen
const TrackingScreen = ({ orderId, onHome }: { orderId: string, onHome: () => void }) => {
  const [order, setOrder] = useState<Order | undefined>(undefined);

  useEffect(() => {
    // Poll for status updates
    const fetchOrder = () => {
      const o = db.getOrderById(orderId);
      setOrder(o);
    };
    fetchOrder();
    const interval = setInterval(fetchOrder, 5000);
    return () => clearInterval(interval);
  }, [orderId]);

  if (!order) return <div className="p-8 text-center flex items-center justify-center h-screen">Carregando pedido...</div>;

  const steps = [OrderStatus.PENDING, OrderStatus.SEPARATING, OrderStatus.ON_ROUTE, OrderStatus.DELIVERED];
  const currentStepIndex = steps.indexOf(order.status);

  return (
    <Layout>
      <Header title={`Pedido #${order.id.slice(0,6)}`} onBack={onHome} />
      <div className="p-6">
        <h2 className="text-xl font-bold text-secondary mb-8 text-center bg-gray-50 py-4 rounded-xl">Status do Pedido</h2>
        
        <div className="relative border-l-4 border-gray-200 ml-4 space-y-10 pl-8 py-2">
          {steps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            
            return (
              <div key={step} className="relative">
                <span className={`absolute -left-[42px] w-6 h-6 rounded-full border-4 transition-colors duration-500 ${isCompleted ? 'bg-primary border-primary' : 'bg-white border-gray-300'}`}></span>
                <h3 className={`font-bold transition-all ${isCurrent ? 'text-secondary text-xl scale-105 origin-left' : 'text-gray-400'}`}>{step}</h3>
                {isCurrent && <p className="text-sm text-primary font-medium mt-1 animate-pulse">Processando...</p>}
              </div>
            );
          })}
        </div>

        <div className="mt-12">
            <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                <Package size={20} />
                Resumo do Pedido
            </h3>
            <Card>
                {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between py-2 border-b border-gray-100 last:border-0 text-sm">
                        <span><span className="font-bold">{item.quantity}x</span> {item.productName}</span>
                        <span>R$ {item.subtotal.toFixed(2)}</span>
                    </div>
                ))}
                <div className="mt-4 pt-2 border-t font-bold flex justify-between text-lg">
                    <span>Total</span>
                    <span>R$ {order.total.toFixed(2)}</span>
                </div>
            </Card>
        </div>
      </div>
    </Layout>
  );
};


// --- ADMIN SCREENS ---

// 8. Admin Login
const AdminLogin = ({ onLoginSuccess, onBack }: { onLoginSuccess: () => void, onBack: () => void }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (db.verifyPin(pin)) {
      db.setAdminSession(true);
      onLoginSuccess();
    } else {
      setError('PIN Incorreto');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex flex-col items-center justify-center p-6 text-white">
      <h1 className="text-3xl font-bold mb-8">Área do Vendedor</h1>
      <p className="mb-4 opacity-80">Digite o PIN de acesso (1234)</p>
      <div className="w-full max-w-xs bg-white/10 p-6 rounded-2xl backdrop-blur-sm">
        <input 
            type="password" 
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full text-center text-4xl tracking-widest p-4 rounded-xl text-black mb-4 font-mono"
            maxLength={4}
            placeholder="****"
            autoFocus
        />
        {error && <p className="text-red-300 text-center mb-4 font-bold bg-red-900/20 py-1 rounded">{error}</p>}
        <Button fullWidth onClick={handleLogin} variant="primary" className="mb-4">Entrar</Button>
        <button onClick={onBack} className="w-full text-white/70 text-sm hover:text-white transition-colors">Voltar para Loja</button>
      </div>
    </div>
  );
};

// 9. Admin Dashboard
const AdminDashboard = ({ onChangeView, onLogout }: any) => {
    const [stats, setStats] = useState({ todayOrders: 0, todaySales: 0, pending: 0 });

    useEffect(() => {
        const orders = db.getOrders();
        // Mock "today" logic just by taking all for this demo, or filter by date
        const todayStr = new Date().toISOString().slice(0, 10);
        const todaysOrders = orders.filter(o => o.date.startsWith(todayStr));
        
        setStats({
            todayOrders: todaysOrders.length,
            todaySales: todaysOrders.reduce((acc, o) => acc + o.total, 0),
            pending: orders.filter(o => o.status === OrderStatus.PENDING).length
        });
    }, []);

    return (
        <Layout>
            <Header 
                title="Painel Admin" 
                rightAction={<button onClick={onLogout} className="bg-red-500 p-2 rounded-lg text-white hover:bg-red-600"><LogOut size={20} /></button>}
            />
            <div className="p-4 grid grid-cols-2 gap-4">
                <Card className="bg-blue-50 border-blue-100 col-span-2">
                    <h3 className="text-blue-800 font-bold flex items-center gap-2">
                        <ShoppingCart size={18} /> Vendas Hoje
                    </h3>
                    <p className="text-4xl font-bold text-blue-900 mt-2">R$ {stats.todaySales.toFixed(2)}</p>
                    <p className="text-sm text-blue-600 mt-1">{stats.todayOrders} pedidos realizados</p>
                </Card>
                <Card className="bg-yellow-50 border-yellow-100">
                    <h3 className="text-yellow-800 font-bold text-sm">Pendentes</h3>
                    <p className="text-3xl font-bold text-yellow-900 mt-1">{stats.pending}</p>
                </Card>
                 <Card className="bg-green-50 border-green-100">
                    <h3 className="text-green-800 font-bold text-sm">Entregues</h3>
                    <p className="text-3xl font-bold text-green-900 mt-1">{db.getOrders().filter(o => o.status === OrderStatus.DELIVERED).length}</p>
                </Card>
            </div>

            <div className="p-4 grid gap-3">
                <Button variant="secondary" onClick={() => onChangeView(Screen.ADMIN_ORDERS)} className="flex items-center justify-center gap-3 py-4 text-lg">
                    <Package size={24} /> Gerenciar Pedidos
                </Button>
                {/* Placeholder buttons for other admin features */}
                <Button variant="outline" className="flex items-center justify-center gap-2 opacity-50 cursor-not-allowed">
                    <Settings size={20} /> Produtos (Em breve)
                </Button>
                <Button variant="outline" className="flex items-center justify-center gap-2 opacity-50 cursor-not-allowed">
                    <Users size={20} /> Clientes (Em breve)
                </Button>
            </div>
        </Layout>
    )
};

// 10. Admin Orders List
const AdminOrders = ({ onBack }: { onBack: () => void }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [filter, setFilter] = useState<string>('ALL');

    const loadOrders = () => {
        const all = db.getOrders();
        // Sort by date desc
        setOrders(all.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    useEffect(() => {
        loadOrders();
    }, []);

    const updateStatus = (id: string, newStatus: OrderStatus) => {
        db.updateOrderStatus(id, newStatus);
        loadOrders();
    };

    const filteredOrders = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);

    return (
        <Layout>
            <Header title="Pedidos" onBack={onBack} />
            <div className="p-4">
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                    {['ALL', OrderStatus.PENDING, OrderStatus.SEPARATING, OrderStatus.ON_ROUTE, OrderStatus.DELIVERED].map(s => (
                        <button 
                            key={s} 
                            onClick={() => setFilter(s)}
                            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${filter === s ? 'bg-secondary text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {s === 'ALL' ? 'Todos' : s}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    {filteredOrders.map(order => (
                        <Card key={order.id} className={`border-l-4 shadow-sm ${
                            order.status === OrderStatus.PENDING ? 'border-l-yellow-400' :
                            order.status === OrderStatus.SEPARATING ? 'border-l-blue-400' :
                            order.status === OrderStatus.ON_ROUTE ? 'border-l-indigo-400' :
                            order.status === OrderStatus.DELIVERED ? 'border-l-green-500' :
                            'border-l-gray-400'
                        }`}>
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-bold text-lg">#{order.id.slice(0,4)} - {order.clientName}</h4>
                                    <p className="text-xs text-gray-500">{new Date(order.date).toLocaleString()}</p>
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded ${
                                     order.status === OrderStatus.PENDING ? 'bg-yellow-100 text-yellow-800' :
                                     order.status === OrderStatus.DELIVERED ? 'bg-green-100 text-green-800' :
                                     'bg-gray-100 text-gray-800'
                                }`}>{order.status}</span>
                            </div>
                            <div className="text-sm text-gray-600 mb-2 bg-gray-50 p-2 rounded">
                                <p className="font-medium">{order.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}</p>
                                <p className="mt-1 font-bold text-secondary">Total: R$ {order.total.toFixed(2)} ({order.paymentMethod})</p>
                                {order.changeFor && <p className="text-xs text-red-500 font-bold">Troco para: R$ {order.changeFor.toFixed(2)}</p>}
                                <p className="italic text-xs mt-2 text-gray-500 flex items-start gap-1">
                                    <MapPin size={12} className="mt-0.5" />
                                    {order.address.street}, {order.address.number} - {order.address.neighborhood}
                                </p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 mt-3">
                                <a 
                                    href={`https://wa.me/55${order.clientPhone.replace(/\D/g, '')}?text=Olá ${order.clientName}, sobre seu pedido #${order.id.slice(0,4)}...`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center gap-1 bg-green-500 text-white py-2 rounded-lg text-sm font-bold hover:bg-green-600"
                                >
                                    WhatsApp
                                </a>
                                <a 
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${order.address.street}, ${order.address.number}, ${order.address.city}`)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center gap-1 bg-blue-500 text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-600"
                                >
                                    Rota GPS
                                </a>
                            </div>

                            <div className="mt-3 pt-3 border-t">
                                <p className="text-xs font-bold text-gray-500 mb-2 uppercase">Alterar Status</p>
                                <div className="flex gap-2 flex-wrap">
                                    {order.status === OrderStatus.PENDING && (
                                        <button onClick={() => updateStatus(order.id, OrderStatus.SEPARATING)} className="bg-yellow-200 text-yellow-800 text-xs font-bold px-3 py-1 rounded hover:bg-yellow-300">Separar</button>
                                    )}
                                    {order.status === OrderStatus.SEPARATING && (
                                        <button onClick={() => updateStatus(order.id, OrderStatus.ON_ROUTE)} className="bg-indigo-200 text-indigo-800 text-xs font-bold px-3 py-1 rounded hover:bg-indigo-300">Enviar</button>
                                    )}
                                    {order.status === OrderStatus.ON_ROUTE && (
                                        <button onClick={() => updateStatus(order.id, OrderStatus.DELIVERED)} className="bg-green-200 text-green-800 text-xs font-bold px-3 py-1 rounded hover:bg-green-300">Entregue</button>
                                    )}
                                    {order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.CANCELLED && (
                                        <button onClick={() => updateStatus(order.id, OrderStatus.CANCELLED)} className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded hover:bg-red-200">Cancelar</button>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                    {filteredOrders.length === 0 && <div className="text-center text-gray-400 mt-10"><p>Nenhum pedido encontrado.</p></div>}
                </div>
            </div>
        </Layout>
    )
}

// --- MAIN APP COMPONENT ---

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.WELCOME);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  // Persistence for cart could be added here
  
  // Handlers
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(i => {
        if (i.product.id === productId) {
          return { ...i, quantity: Math.max(0, i.quantity + delta) };
        }
        return i;
      }).filter(i => i.quantity > 0);
    });
  };

  const handleCreateOrder = (clientData: Client, paymentMethod: PaymentMethod, change: number | undefined, recurrence: RecurrenceType) => {
    // Save client locally
    db.saveClientLocal(clientData);

    // Calculate totals
    const productsTotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const deliveryFee = 5.00;
    const total = productsTotal + deliveryFee;

    const newOrder: Order = {
      id: Date.now().toString(), // Simple ID generation
      clientId: clientData.phone, // using phone as ID for simplicity
      clientName: clientData.name,
      clientPhone: clientData.phone,
      address: clientData.address,
      date: new Date().toISOString(),
      status: OrderStatus.PENDING,
      items: cart.map(i => ({
        productId: i.product.id,
        productName: i.product.name,
        quantity: i.quantity,
        unitPrice: i.product.price,
        subtotal: i.product.price * i.quantity
      })),
      paymentMethod,
      changeFor: change,
      productsTotal,
      deliveryFee,
      total,
      recurrence,
      history: [{ status: OrderStatus.PENDING, timestamp: new Date().toISOString() }]
    };

    db.createOrder(newOrder);
    setCurrentOrder(newOrder);
    setCart([]); // Clear cart
    setCurrentScreen(Screen.CONFIRMATION);
  };

  const handleAdminLogout = () => {
      db.setAdminSession(false);
      setCurrentScreen(Screen.WELCOME);
  }

  // Router Switch
  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.WELCOME:
        return <WelcomeScreen 
          onStart={() => setCurrentScreen(Screen.CATALOG)} 
          onAdmin={() => {
              if(db.isAdminLoggedIn()) setCurrentScreen(Screen.ADMIN_DASHBOARD);
              else setCurrentScreen(Screen.ADMIN_LOGIN);
          }} 
        />;
      
      case Screen.CATALOG:
        return <CatalogScreen 
          cartCount={cart.reduce((a,b) => a + b.quantity, 0)}
          onAddToCart={addToCart}
          onGoToCart={() => setCurrentScreen(Screen.CART)}
          onBack={() => setCurrentScreen(Screen.WELCOME)}
        />;
      
      case Screen.CART:
        return <CartScreen 
          cart={cart}
          onUpdateQty={updateCartQty}
          onCheckout={() => setCurrentScreen(Screen.CHECKOUT_DATA)}
          onBack={() => setCurrentScreen(Screen.CATALOG)}
        />;

      case Screen.CHECKOUT_DATA:
        return <CheckoutDataScreen 
          initialData={db.getClientLocal()}
          onSubmit={(data) => {
            // Temporary storage of form data until payment finished? 
            // For simplicity, we just save to DB immediately or pass it down.
            // Let's save to DB as current context to reuse in next step
            db.saveClientLocal(data); 
            setCurrentScreen(Screen.CHECKOUT_PAYMENT);
          }}
          onBack={() => setCurrentScreen(Screen.CART)}
        />;

      case Screen.CHECKOUT_PAYMENT:
        const client = db.getClientLocal();
        const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
        return <CheckoutPaymentScreen 
          total={subtotal + 5.00}
          onFinish={(method, change, recurrence) => {
             if(client) handleCreateOrder(client, method, change, recurrence);
          }}
          onBack={() => setCurrentScreen(Screen.CHECKOUT_DATA)}
        />;

      case Screen.CONFIRMATION:
        return <ConfirmationScreen 
          order={currentOrder}
          onTrack={() => setCurrentScreen(Screen.TRACKING)}
          onHome={() => setCurrentScreen(Screen.CATALOG)} // Start new order
        />;

      case Screen.TRACKING:
        return <TrackingScreen 
          orderId={currentOrder?.id || ''}
          onHome={() => setCurrentScreen(Screen.CATALOG)}
        />;

      // Admin
      case Screen.ADMIN_LOGIN:
        return <AdminLogin 
            onLoginSuccess={() => setCurrentScreen(Screen.ADMIN_DASHBOARD)} 
            onBack={() => setCurrentScreen(Screen.WELCOME)}
        />;
      
      case Screen.ADMIN_DASHBOARD:
          return <AdminDashboard 
            onChangeView={setCurrentScreen}
            onLogout={handleAdminLogout}
          />;

      case Screen.ADMIN_ORDERS:
          return <AdminOrders onBack={() => setCurrentScreen(Screen.ADMIN_DASHBOARD)} />;
      
      default:
        return <div className="p-10 text-center">Tela não encontrada</div>;
    }
  };

  return (
    <div className="font-sans text-gray-800">
      {renderScreen()}
    </div>
  );
}