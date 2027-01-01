"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RefreshCw, Trash2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { restoreCategory } from '@/lib/api';
import type { Category } from '@/types/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeletedCategoriesClient({ deletedCategories }: { deletedCategories: Category[] }) {
  const [restoring, setRestoring] = useState<string | null>(null);
  const router = useRouter();

  const handleRestore = async (categoryId: string) => {
    setRestoring(categoryId);
    try {
      await restoreCategory(categoryId);
      toast.success('Category restored');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to restore category');
    } finally {
      setRestoring(null);
    }
  };

  const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString() : '');

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Deleted Categories
            </h1>
            <p className="text-gray-600">Manage and restore deleted categories</p>
          </div>
        </div>
        <Button 
          onClick={() => router.refresh()}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {deletedCategories.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Trash2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No deleted categories</h3>
            <p className="text-gray-500 mb-6">
              You haven&apos;t deleted any categories yet. When you delete categories, they&apos;ll appear here and can be restored.
            </p>
            <Button onClick={() => router.push('/categories')}>
              Back to Categories
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Found {deletedCategories.length} deleted categor{deletedCategories.length === 1 ? 'y' : 'ies'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deletedCategories.map((category) => (
              <Card key={category.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: category.color || '#6B7280' }}
                    />
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                  </div>
                  {category.description && (
                    <CardDescription className="text-sm">
                      {category.description}
                    </CardDescription>
                  )}
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <Badge variant="destructive" className="text-xs">
                      Deleted {formatDate(category.deletedAt)}
                    </Badge>
                  </div>
                  
                  <div className="text-xs text-gray-500 space-y-1">
                  </div>

                  <div className="pt-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          size="sm" 
                          className="w-full flex items-center gap-2"
                          disabled={restoring === category.id}
                        >
                          <RotateCcw className="h-4 w-4" />
                          {restoring === category.id ? 'Restoring...' : 'Restore Category'}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Restore Category</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to restore &quot;{category.name}&quot;? 
                            This will make the category active again and it will appear in your categories list.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRestore(category.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Restore
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}