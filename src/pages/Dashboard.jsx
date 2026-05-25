import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Package, Eye, Trash2, Store, Edit, X, ShoppingBag, Copy, Check } from 'lucide-react'
import { useStore } from '../context/StoreContext.jsx'
import { useToast } from '../components/Toast.jsx'
import ImageUpload from '../components/ImageUpload.jsx'
import StoreOrdersPanel from '../components/StoreOrdersPanel.jsx'
import SubscriptionBanner from '../components/SubscriptionBanner.jsx'

const emptyProduct = { name: '', description: '', price: '', stock: '', image: '', category: '' }
const emptyStore = { name: '', description: '', category: 'Electronics', banner: '' }

export default function Dashboard() {
  const {
    user,
    myStores,
    authLoading,
    createStore,
    updateStore,
    deleteStore,
    addProduct,
    updateProduct,
    deleteProduct,
    uploadImage,
    refreshStoreOrders,
    getStoreOrders,
    updateOrderStatus,
  } = useStore()

  const toast = useToast()
  const [sub, setSub] = useState(null)
  const canManage = sub?.status === 'active'

  const [copiedStoreId, setCopiedStoreId] = useState(null)
  const copyStoreLink = (e, storeId) => {
    e.stopPropagation()
    const url = `${window.location.origin}/store/${storeId}`
    navigator.clipboard.writeText(url)
    setCopiedStoreId(storeId)
    setTimeout(() => setCopiedStoreId(null), 2000)
    toast('Store link copied!')
  }

  const [showCreateStore, setShowCreateStore] = useState(false)
  const [editingStore, setEditingStore] = useState(null)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [storeForm, setStoreForm] = useState(emptyStore)
  const [productForm, setProductForm] = useState(emptyProduct)
  const [activeStoreId, setActiveStoreId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [activeTab, setActiveTab] = useState('products')

  const totalProducts = myStores.reduce((sum, s) => sum + s.products.length, 0)
  const activeStore = myStores.find(s => s.id === activeStoreId) || myStores[0]
  const storeOrders = activeStore ? getStoreOrders(activeStore.id) : []

  useEffect(() => {
    if (activeStore?.id && activeTab === 'orders') {
      refreshStoreOrders(activeStore.id).catch(() => {})
    }
  }, [activeStore?.id, activeTab, refreshStoreOrders])

  if (authLoading) {
    return <div className="text-center py-20 text-gray-400">Loading...</div>
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <Store size={48} className="mx-auto mb-4 text-primary opacity-60" />
        <h2 className="text-2xl font-bold mb-2">Manage Your Store</h2>
        <p className="text-gray-500 mb-6">Sign in to access your seller dashboard</p>
        <Link to="/login" className="btn-primary">Sign In to Continue</Link>
      </div>
    )
  }

  const handleCreateStore = async (e) => {
    e.preventDefault()
    try {
      const newStore = await createStore(storeForm)
      setShowCreateStore(false)
      setStoreForm(emptyStore)
      setActiveStoreId(newStore.id)
      toast('Store created successfully!')
    } catch (err) {
      toast(err.message || 'Failed to create store', 'error')
    }
  }

  const handleEditStore = async (e) => {
    e.preventDefault()
    try {
      await updateStore(editingStore.id, storeForm)
      setEditingStore(null)
      setStoreForm(emptyStore)
      toast('Store updated!')
    } catch (err) {
      toast(err.message || 'Failed to update store', 'error')
    }
  }

  const openEditStore = (store, e) => {
    e.stopPropagation()
    setEditingStore(store)
    setStoreForm({ name: store.name, description: store.description, category: store.category, banner: store.banner })
  }

  const handleDeleteStore = async () => {
    try {
      await deleteStore(confirmDelete.id)
      if (activeStore?.id === confirmDelete.id) setActiveStoreId(null)
      setConfirmDelete(null)
      toast('Store deleted.', 'info')
    } catch (err) {
      toast(err.message || 'Failed to delete store', 'error')
    }
  }

  const handleAddProduct = async (e) => {
    e.preventDefault()
    try {
      await addProduct(activeStore.id, {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock, 10),
      })
      setShowAddProduct(false)
      setProductForm(emptyProduct)
      toast('Product added!')
    } catch (err) {
      toast(err.message || 'Failed to add product', 'error')
    }
  }

  const handleEditProduct = async (e) => {
    e.preventDefault()
    try {
      await updateProduct(activeStore.id, editingProduct.id, {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock, 10),
      })
      setEditingProduct(null)
      setProductForm(emptyProduct)
      toast('Product updated!')
    } catch (err) {
      toast(err.message || 'Failed to update product', 'error')
    }
  }

  const openEditProduct = (product) => {
    setEditingProduct(product)
    setProductForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      stock: String(product.stock),
      image: product.image,
      category: product.category || '',
    })
  }

  const handleDeleteProduct = async () => {
    try {
      await deleteProduct(confirmDelete.storeId, confirmDelete.id)
      setConfirmDelete(null)
      toast('Product deleted.', 'info')
    } catch (err) {
      toast(err.message || 'Failed to delete product', 'error')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Seller Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Welcome back, {user.name}</p>
        </div>
        <button
          onClick={() => {
            if (!canManage) { toast('Subscribe to create a store', 'error'); return }
            setShowCreateStore(true)
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} /> New Store
        </button>
      </div>

      <SubscriptionBanner onSubLoaded={setSub} />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'My Stores', value: myStores.length, icon: <Store size={20} className="text-primary" /> },
          { label: 'Total Products', value: totalProducts, icon: <Package size={20} className="text-accent" /> },
          { label: 'Store Orders', value: storeOrders.length, icon: <ShoppingBag size={20} className="text-secondary" /> },
        ].map((stat, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">{stat.label}</span>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {myStores.length === 0 ? (
        <div className="card p-12 text-center">
          <Store size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold mb-2">No stores yet</h3>
          <p className="text-gray-400 mb-4">Create your first store to start selling</p>
          <button
            onClick={() => {
              if (!canManage) { toast('Subscribe to create a store', 'error'); return }
              setShowCreateStore(true)
            }}
            className="btn-primary"
          >
            Create Store
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Store List */}
          <div className="space-y-3">
            <h2 className="font-semibold text-gray-700">Your Stores</h2>
            {myStores.map(store => (
              <div
                key={store.id}
                onClick={() => setActiveStoreId(store.id)}
                className={`card p-4 cursor-pointer transition-all ${activeStore?.id === store.id ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
              >
                <div className="flex items-center gap-3">
                  <img src={store.banner || 'https://placehold.co/48x48?text=S'} alt={store.name} className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{store.name}</p>
                    <p className="text-xs text-gray-400">{store.products.length} products</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { if (!canManage) return; openEditStore(store, e) }}
                      className={`p-1 transition-colors ${canManage ? 'text-gray-400 hover:text-primary' : 'text-gray-200 cursor-not-allowed'}`}
                      title={canManage ? 'Edit store' : 'Subscription required'}
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); if (!canManage) return; setConfirmDelete({ type: 'store', id: store.id }) }}
                      className={`p-1 transition-colors ${canManage ? 'text-gray-400 hover:text-red-500' : 'text-gray-200 cursor-not-allowed'}`}
                      title={canManage ? 'Delete store' : 'Subscription required'}
                    >
                      <Trash2 size={14} />
                    </button>
                    <button onClick={(e) => copyStoreLink(e, store.id)} className="p-1 text-gray-400 hover:text-primary transition-colors" title="Copy store link">
                      {copiedStoreId === store.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    </button>
                    <Link to={`/store/${store.id}`} onClick={e => e.stopPropagation()} className="p-1 text-gray-400 hover:text-primary transition-colors" title="View store">
                      <Eye size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Active store panel */}
          {activeStore && (
            <div className="lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-semibold text-gray-700">{activeStore.name}</h2>
                <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors ${activeTab === 'products' ? 'bg-white shadow-sm font-medium text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Products
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors flex items-center gap-1.5 ${activeTab === 'orders' ? 'bg-white shadow-sm font-medium text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    <ShoppingBag size={14} /> Orders
                    {storeOrders.length > 0 && (
                      <span className="bg-primary text-white text-xs px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                        {storeOrders.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {activeTab === 'products' && (
                <>
                  <div className="flex justify-end mb-3">
                    <button
                      onClick={() => { if (!canManage) { toast('Subscription required to add products', 'error'); return } setShowAddProduct(true) }}
                      className={`flex items-center gap-1.5 text-sm py-1.5 px-3 ${canManage ? 'btn-primary' : 'bg-gray-200 text-gray-400 rounded-lg cursor-not-allowed'}`}
                    >
                      <Plus size={14} /> Add Product
                    </button>
                  </div>
                  {activeStore.products.length === 0 ? (
                    <div className="card p-8 text-center text-gray-400">
                      <Package size={36} className="mx-auto mb-2 opacity-30" />
                      <p>No products yet. Add your first product.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeStore.products.map(p => (
                        <div key={p.id} className="card p-4 flex items-center gap-4">
                          <img src={p.image || 'https://placehold.co/56x56?text=P'} alt={p.name} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{p.name}</p>
                            <p className="text-sm text-gray-400">{p.category} · {p.stock} in stock</p>
                          </div>
                          <p className="font-bold text-primary">${p.price.toFixed(2)}</p>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => { if (!canManage) return; openEditProduct(p) }}
                              className={`p-1.5 transition-colors ${canManage ? 'text-gray-400 hover:text-primary' : 'text-gray-200 cursor-not-allowed'}`}
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              onClick={() => { if (!canManage) return; setConfirmDelete({ type: 'product', id: p.id, storeId: activeStore.id }) }}
                              className={`p-1.5 transition-colors ${canManage ? 'text-gray-400 hover:text-red-500' : 'text-gray-200 cursor-not-allowed'}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === 'orders' && (
                <StoreOrdersPanel
                  orders={storeOrders}
                  storeId={activeStore.id}
                  storeName={activeStore.name}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showCreateStore && (
        <StoreModal
          title="Create New Store"
          form={storeForm}
          setForm={setStoreForm}
          onSubmit={handleCreateStore}
          onClose={() => { setShowCreateStore(false); setStoreForm(emptyStore) }}
          submitLabel="Create Store"
          onUploadFile={uploadImage}
        />
      )}

      {editingStore && (
        <StoreModal
          title="Edit Store"
          form={storeForm}
          setForm={setStoreForm}
          onSubmit={handleEditStore}
          onClose={() => { setEditingStore(null); setStoreForm(emptyStore) }}
          submitLabel="Save Changes"
          onUploadFile={uploadImage}
        />
      )}

      {showAddProduct && (
        <ProductModal
          title="Add Product"
          form={productForm}
          setForm={setProductForm}
          onSubmit={handleAddProduct}
          onClose={() => { setShowAddProduct(false); setProductForm(emptyProduct) }}
          submitLabel="Add Product"
          onUploadFile={uploadImage}
        />
      )}

      {editingProduct && (
        <ProductModal
          title="Edit Product"
          form={productForm}
          setForm={setProductForm}
          onSubmit={handleEditProduct}
          onClose={() => { setEditingProduct(null); setProductForm(emptyProduct) }}
          submitLabel="Save Changes"
          onUploadFile={uploadImage}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 text-center">
            <div className="bg-red-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h3 className="font-bold text-lg mb-1">Are you sure?</h3>
            <p className="text-gray-500 text-sm mb-5">
              {confirmDelete.type === 'store'
                ? 'This will permanently delete the store and all its products.'
                : 'This will permanently delete this product.'}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={confirmDelete.type === 'store' ? handleDeleteStore : handleDeleteProduct}
                className="flex-1 bg-red-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StoreModal({ title, form, setForm, onSubmit, onClose, submitLabel, onUploadFile }) {
  const storeCategories = ['Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports', 'Food', 'Books', 'Other']
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Store Name</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="My Awesome Store" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" rows={3} placeholder="What do you sell?" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {storeCategories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <ImageUpload
            label="Banner Image"
            aspectHint="Recommended: 1200x400"
            value={form.banner}
            onChange={val => setForm({ ...form, banner: val })}
            onUploadFile={onUploadFile}
          />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">{submitLabel}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ProductModal({ title, form, setForm, onSubmit, onClose, submitLabel, onUploadFile }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Product name" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" rows={3} placeholder="Describe your product for buyers" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Price ($)</label>
              <input required type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock</label>
              <input required type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="e.g. Electronics" />
          </div>
          <ImageUpload
            label="Product Image"
            aspectHint="Recommended: 800x800 (square)"
            value={form.image}
            onChange={val => setForm({ ...form, image: val })}
            onUploadFile={onUploadFile}
          />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">{submitLabel}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
