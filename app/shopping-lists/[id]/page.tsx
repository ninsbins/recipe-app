'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import type { ShoppingList } from '@/types';
import { formatDate } from '@/lib/utils';

export default function ShoppingListDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [list, setList] = useState<ShoppingList | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchList();
  }, [params.id]);

  const fetchList = async () => {
    try {
      const response = await fetch(`/api/shopping-lists`);
      const data = await response.json();
      const foundList = data.data?.find((l: ShoppingList) => l.id === parseInt(params.id));
      setList(foundList || null);
    } catch (error) {
      console.error('Error fetching shopping list:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleItem = async (itemId: number, checked: boolean) => {
    try {
      const response = await fetch('/api/shopping-lists', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_id: itemId,
          checked: !checked,
        }),
      });

      if (response.ok) {
        await fetchList();
      }
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const handleMarkComplete = async () => {
    if (!list) return;

    try {
      const response = await fetch('/api/shopping-lists', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: list.id,
          completed: !list.completed,
        }),
      });

      if (response.ok) {
        await fetchList();
      }
    } catch (error) {
      console.error('Error updating list:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this shopping list?')) return;

    try {
      const response = await fetch(`/api/shopping-lists?id=${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/shopping-lists');
      } else {
        alert('Failed to delete shopping list');
      }
    } catch (error) {
      console.error('Error deleting shopping list:', error);
      alert('Failed to delete shopping list');
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading shopping list...</p>
        </div>
      </div>
    );
  }

  if (!list) {
    return (
      <div className="container py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Shopping list not found</p>
          <Link href="/shopping-lists" className="btn-primary">
            Back to Shopping Lists
          </Link>
        </div>
      </div>
    );
  }

  const itemCount = list.items?.length || 0;
  const checkedCount = list.items?.filter(item => item.checked).length || 0;
  const progress = itemCount > 0 ? Math.round((checkedCount / itemCount) * 100) : 0;

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/shopping-lists"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Shopping Lists
        </Link>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{list.name}</h1>
            <p className="text-muted-foreground">
              Created {formatDate(list.created_at)}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleMarkComplete}
              className={list.completed ? 'btn-outline' : 'btn-primary'}
            >
              {list.completed ? 'Mark Incomplete' : 'Mark Complete'}
            </button>
            <button onClick={handleDelete} className="btn-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </button>
          </div>
        </div>

        {/* Progress */}
        {itemCount > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">
                {checkedCount} of {itemCount} items checked
              </span>
              <span className="font-medium">{progress}%</span>
            </div>
            <div className="h-3 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Shopping List Items */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Items</h2>
        </div>
        <div className="card-content">
          {itemCount === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No items in this shopping list
            </p>
          ) : (
            <div className="space-y-2">
              {list.items?.map(item => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors cursor-pointer"
                  onClick={() => handleToggleItem(item.id, item.checked)}
                >
                  <button className="flex-shrink-0">
                    {item.checked ? (
                      <CheckCircle2 className="h-6 w-6 text-primary" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div
                      className={`font-medium ${
                        item.checked ? 'line-through text-muted-foreground' : ''
                      }`}
                    >
                      {item.ingredient?.name}
                    </div>
                  </div>

                  <div
                    className={`text-sm font-medium ${
                      item.checked ? 'text-muted-foreground' : ''
                    }`}
                  >
                    {item.quantity} {item.unit}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="card mt-6 bg-primary/5 border-primary/20">
        <div className="card-header">
          <h3 className="card-title text-base">Shopping Tips</h3>
        </div>
        <div className="card-content">
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Tap items to check them off as you shop</li>
            <li>• Items are organized by ingredient name</li>
            <li>• Mark the list as complete when you're done shopping</li>
            <li>• You can update your inventory after shopping</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
