"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  createBookmark,
  updateBookmark,
  deleteBookmark,
  generateContent,
  bulkUploadResources,
  type ActionState,
} from "@/lib/actions";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Upload, Loader2, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  icon: string | null;
  createdAt: Date;
  updatedAt: Date | null;
}

interface Bookmark {
  id: number;
  title: string;
  slug: string;
  url: string;
  description: string | null;
  overview: string | null;
  search_results: string | null;
  favicon: string | null;
  ogImage: string | null;
  categoryId: string | null;
  isFavorite: boolean;
  isArchived: boolean;
  isStudentOnly: boolean;
  claimUrl: string | null;
  claimInstructions: string | null;
  provider: string | null;
  eligibility: string | null;
  claimMethod: string | null;
  institutionVerificationRequired: boolean;
  isCompletelyFree: boolean;
  benefits: string | null;
  region: string | null;
  expiryInfo: string | null;
  ownerOrg: string | null;
  contactEmail: string | null;
  verificationDocsRequired: boolean;
  status: string | null;
  tags: string | null;
  createdAt: Date;
  updatedAt: Date;
  notes: string | null;
}

interface BookmarkWithCategory extends Bookmark {
  category: Category | null;
}

interface BookmarkManagerProps {
  categories: Category[];
  bookmarks: BookmarkWithCategory[];
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function BookmarkManager({
  bookmarks,
  categories,
}: BookmarkManagerProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isBulkSheetOpen, setIsBulkSheetOpen] = useState(false);

  const [bulkUploadState, setBulkUploadState] = useState<ActionState | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isOgUploading, setIsOgUploading] = useState(false);

  const [bookmarkToDelete, setBookmarkToDelete] =
    useState<BookmarkWithCategory | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [selectedBookmark, setSelectedBookmark] =
    useState<BookmarkWithCategory | null>(null);
  const [isNewBookmark, setIsNewBookmark] = useState(true);

  const [query, setQuery] = useState("");
  const [showStudentOnly, setShowStudentOnly] = useState(false);
  const [showClaimable, setShowClaimable] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const isBusy = isSaving || isOgUploading || isUploading || isGenerating;
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    if (bulkUploadState?.success) {
      if (
        bulkUploadState.progress?.current === bulkUploadState.progress?.total
      ) {
        toast.success(
          bulkUploadState.message || "Bookmarks uploaded successfully",
        );
        setIsUploading(false);
        setIsSheetOpen(false);
        setBulkUploadState(null);
      } else if (bulkUploadState.progress?.lastAdded) {
        toast.success(`Added: ${bulkUploadState.progress.lastAdded}`);
      }
    } else if (bulkUploadState?.error) {
      toast.error(bulkUploadState.error);
      if (
        !bulkUploadState.progress ||
        bulkUploadState.progress.current === bulkUploadState.progress.total
      ) {
        setIsUploading(false);
      }
    }
  }, [bulkUploadState]);

  // Form state management
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    url: "",
    description: "",
    overview: "",
    search_results: "",
    favicon: "",
    ogImage: "",
    categoryId: "none",
    isFavorite: false,
    isArchived: false,
    isStudentOnly: true,
    claimUrl: "",
    claimInstructions: "",
    provider: "",
    eligibility: "",
    claimMethod: "",
    institutionVerificationRequired: false,
    isCompletelyFree: false,
    benefits: "",
    region: "",
    expiryInfo: "",
    ownerOrg: "",
    contactEmail: "",
    verificationDocsRequired: false,
    status: "",
    tags: "",
  });

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const formData = new FormData(e.currentTarget);
      const formDataObject = {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        url: formData.get("url") as string,
        slug: formData.get("slug") as string,
        overview: formData.get("overview") as string,
        favicon: formData.get("favicon") as string,
        ogImage: formData.get("ogImage") as string,
        search_results: formData.get("search_results") as string,
        categoryId: formData.get("categoryId") as string,
        isFavorite: formData.get("isFavorite") as string,
        isArchived: formData.get("isArchived") as string,
        isStudentOnly: formData.get("isStudentOnly") as string,
        claimUrl: formData.get("claimUrl") as string,
        claimInstructions: formData.get("claimInstructions") as string,
        provider: formData.get("provider") as string,
        eligibility: formData.get("eligibility") as string,
        claimMethod: formData.get("claimMethod") as string,
        institutionVerificationRequired: formData.get("institutionVerificationRequired") as string,
        isCompletelyFree: formData.get("isCompletelyFree") as string,
        benefits: formData.get("benefits") as string,
        region: formData.get("region") as string,
        expiryInfo: formData.get("expiryInfo") as string,
        ownerOrg: formData.get("ownerOrg") as string,
        contactEmail: formData.get("contactEmail") as string,
        verificationDocsRequired: formData.get("verificationDocsRequired") as string,
        status: formData.get("status") as string,
        tags: formData.get("tags") as string,
      };

      if (!isNewBookmark) {
        (formDataObject as any).id = formData.get("id") as string;
      }

      const result = isNewBookmark
        ? await createBookmark(null, formDataObject)
        : await updateBookmark(null, formDataObject as any);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(
          isNewBookmark ? "Bookmark created!" : "Bookmark updated!",
        );
        setIsSheetOpen(false);
        resetForm();
      }
    } catch (err) {
      console.error("Error saving bookmark:", err);
      toast.error("Failed to save bookmark");
    } finally {
      setIsSaving(false);
    }
  };

  // Reset form when sheet opens/closes
  useEffect(() => {
    if (isSheetOpen) {
      if (selectedBookmark) {
        setFormData({
          title: selectedBookmark.title,
          slug: selectedBookmark.slug,
          url: selectedBookmark.url,
          description: selectedBookmark.description || "",
          overview: selectedBookmark.overview || "",
          search_results: selectedBookmark.search_results || "",
          favicon: selectedBookmark.favicon || "",
          ogImage: selectedBookmark.ogImage || "",
          categoryId: selectedBookmark.categoryId?.toString() || "none",
          isFavorite: selectedBookmark.isFavorite,
          isArchived: selectedBookmark.isArchived,
          isStudentOnly: selectedBookmark.isStudentOnly,
          claimUrl: selectedBookmark.claimUrl || "",
          claimInstructions: selectedBookmark.claimInstructions || "",
          provider: selectedBookmark.provider || "",
          eligibility: selectedBookmark.eligibility || "",
          claimMethod: selectedBookmark.claimMethod || "",
          institutionVerificationRequired: selectedBookmark.institutionVerificationRequired || false,
          isCompletelyFree: selectedBookmark.isCompletelyFree || false,
          benefits: selectedBookmark.benefits || "",
          region: selectedBookmark.region || "",
          expiryInfo: selectedBookmark.expiryInfo || "",
          ownerOrg: selectedBookmark.ownerOrg || "",
          contactEmail: selectedBookmark.contactEmail || "",
          verificationDocsRequired: selectedBookmark.verificationDocsRequired || false,
          status: selectedBookmark.status || "",
          tags: selectedBookmark.tags || "",
        });
      } else {
        resetForm();
      }
    }
  }, [isSheetOpen, selectedBookmark]);

  const resetForm = () => {
    setFormData({
      title: "",
      slug: "",
      url: "",
      description: "",
      overview: "",
      search_results: "",
      favicon: "",
      ogImage: "",
      categoryId: "none",
      isFavorite: false,
      isArchived: false,
      isStudentOnly: true,
      claimUrl: "",
      claimInstructions: "",
      provider: "",
      eligibility: "",
      claimMethod: "",
      institutionVerificationRequired: false,
      isCompletelyFree: false,
      benefits: "",
      region: "",
      expiryInfo: "",
      ownerOrg: "",
      contactEmail: "",
      verificationDocsRequired: false,
      status: "",
      tags: "",
    });
  };

  const handleEdit = (bookmark: BookmarkWithCategory) => {
    setSelectedBookmark(bookmark);
    setIsNewBookmark(false);
    setIsSheetOpen(true);
  };

  const handleNew = () => {
    setSelectedBookmark(null);
    setIsNewBookmark(true);
    setIsSheetOpen(true);
  };

  const handleDelete = async (bookmark: BookmarkWithCategory) => {
    setIsDeleting(true);
    setBookmarkToDelete(bookmark);

    try {
      const deleteData = {
        id: bookmark.id.toString(),
        url: bookmark.url,
      };
      const result = await deleteBookmark(null, deleteData);

      if (result.success) {
        toast.success("Bookmark deleted!");
        setBookmarkToDelete(null);
      } else {
        toast.error(result.error || "Failed to delete bookmark");
      }
    } catch (err) {
      console.error("Error deleting bookmark:", err);
      toast.error("Failed to delete bookmark");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const slug = generateSlug(title);
    setFormData((prev) => ({ ...prev, title, slug }));
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let url = e.target.value.trim();
    if (url && !url.match(/^https?:\/\//)) {
      url = `https://${url}`;
    }
    setFormData((prev) => ({ ...prev, url }));
  };

  const handleGenerateContent = async (form: HTMLFormElement) => {
    if (isGenerating) return;

    try {
      setIsGenerating(true);
      const formData = new FormData(form);
      const url = formData.get("url") as string;

      if (!url) {
        toast.error("Please enter a URL first");
        return;
      }

      // Create a new FormData with just the URL
      const data = new FormData();
      data.append("url", url);

      const result = await generateContent(url);

      if ("error" in result) {
        toast.error(result.error as string);
      } else {
        setFormData((prev) => ({
          ...prev,
          title: result.title || prev.title,
          description: result.description || prev.description,
          overview: result.overview || prev.overview,
          favicon: result.favicon || prev.favicon,
          slug: result.slug || prev.slug,
        }));
        toast.success("Content generated successfully!");
      }
    } catch (err) {
      console.error("Error generating content:", err);
      toast.error("Failed to generate content");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBulkUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const file = formData.get("file") as File;

    if (!file) {
      toast.error("Please select a file to upload");
      return;
    }

    try {
      setIsUploading(true);
      const text = await file.text();
      const result = await bulkUploadResources(null, { csv: text });

      if (result.success) {
        toast.success(result.message || "Bookmarks uploaded successfully");
        setIsBulkSheetOpen(false);
      } else {
        toast.error(result.error || "Failed to upload bookmarks");
      }

      setBulkUploadState(result);
    } catch (error) {
      toast.error("Failed to process the CSV file");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Manage Bookmarks</h2>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsBulkSheetOpen(true)}
            size="sm"
            variant="outline"
          >
            <Upload className="mr-2 h-4 w-4" />
            Bulk Upload
          </Button>
          <Button onClick={handleNew} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Bookmark
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant={showStudentOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setShowStudentOnly((v) => !v)}
            aria-pressed={showStudentOnly}
          >
            Student-only
          </Button>
          <Button
            variant={showFavorites ? "default" : "outline"}
            size="sm"
            onClick={() => setShowFavorites((v) => !v)}
            aria-pressed={showFavorites}
          >
            Favorites
          </Button>
          <Button
            variant={showClaimable ? "default" : "outline"}
            size="sm"
            onClick={() => setShowClaimable((v) => !v)}
            aria-pressed={showClaimable}
          >
            Claimable
          </Button>
        </div>
        <div className="max-w-xs flex-1">
          <Input
            placeholder="Search title or provider"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Provider</TableHead>
              <TableHead>Claim</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookmarks
              .filter((b) => (showStudentOnly ? b.isStudentOnly : true))
              .filter((b) => (showClaimable ? Boolean(b.claimUrl) : true))
              .filter((b) => (showFavorites ? b.isFavorite : true))
              .filter((b) =>
                query
                  ? (b.title + " " + (b.provider || "")).toLowerCase().includes(query.toLowerCase())
                  : true,
              )
              .map((bookmark) => (
              <TableRow key={bookmark.id}>
                <TableCell className="font-medium">{bookmark.title}</TableCell>
                <TableCell>
                  {bookmark.category && (
                    <Badge
                      style={{
                        backgroundColor: bookmark.category.color || undefined,
                        color: "white",
                      }}
                    >
                      {bookmark.category.name}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{bookmark.provider || ""}</TableCell>
                <TableCell>
                  {bookmark.claimUrl ? (
                    <Badge variant="secondary">Claimable</Badge>
                  ) : (
                    <Badge variant="outline">—</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {bookmark.isFavorite && (
                      <Badge variant="secondary">Favorite</Badge>
                    )}
                    {bookmark.isStudentOnly && (
                      <Badge variant="secondary">Student</Badge>
                    )}
                    {bookmark.isArchived && (
                      <Badge variant="secondary">Archived</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(bookmark)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(bookmark)}
                      disabled={
                        isDeleting && bookmarkToDelete?.id === bookmark.id
                      }
                    >
                      {isDeleting && bookmarkToDelete?.id === bookmark.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-destructive" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <DialogContent className="w-full sm:max-w-2xl max-h-[85vh] overflow-y-auto p-0">
          <div className="flex h-full flex-col">
            <div className="border-b p-6">
              <DialogHeader>
                <DialogTitle>
                  {isNewBookmark ? "Add Bookmark" : "Edit Bookmark"}
                </DialogTitle>
                <DialogDescription>
                  {isNewBookmark
                    ? "Add a new bookmark to your collection"
                    : "Update the details of your bookmark"}
                </DialogDescription>
              </DialogHeader>
            </div>
            <AnimatePresence>
              {(isSaving || isOgUploading) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="sticky top-0 z-20"
                >
                  <div className="relative h-1 bg-muted">
                    <motion.div
                      initial={{ x: "-100%" }}
                      animate={{ x: "100%" }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute left-0 top-0 h-1 w-1/3 bg-primary"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          <form
            id="bookmarkForm"
            onSubmit={handleSubmit}
            className="p-6 space-y-6"
            aria-busy={isBusy}
          >
            <input type="hidden" name="ogImage" value={formData.ogImage} />
            <input type="hidden" name="id" value={selectedBookmark?.id || ""} />
            <input type="hidden" name="slug" value={formData.slug} />
            <input type="hidden" name="isFavorite" value={formData.isFavorite ? "true" : "false"} />
            <input type="hidden" name="isArchived" value={formData.isArchived ? "true" : "false"} />
            <input type="hidden" name="isStudentOnly" value={formData.isStudentOnly ? "true" : "false"} />
            <input type="hidden" name="institutionVerificationRequired" value={formData.institutionVerificationRequired ? "true" : "false"} />
            <input type="hidden" name="isCompletelyFree" value={formData.isCompletelyFree ? "true" : "false"} />
            <input type="hidden" name="verificationDocsRequired" value={formData.verificationDocsRequired ? "true" : "false"} />

            <div className="space-y-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="url">URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="url"
                      name="url"
                      type="url"
                      required
                      value={formData.url}
                      onChange={handleUrlChange}
                      placeholder="https://example.com"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        const form = document.getElementById(
                          "bookmarkForm",
                        ) as HTMLFormElement;
                        if (form) handleGenerateContent(form);
                      }}
                      disabled={isGenerating || isBusy}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        "Generate"
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    name="title"
                    required
                    value={formData.title}
                    onChange={handleTitleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="overview">Overview</Label>
                  <Textarea
                    id="overview"
                    name="overview"
                    value={formData.overview}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        overview: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="provider">Provider</Label>
                    <Input
                      id="provider"
                      name="provider"
                      value={formData.provider}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          provider: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="claimUrl">Claim URL</Label>
                    <Input
                      id="claimUrl"
                      name="claimUrl"
                      type="url"
                      value={formData.claimUrl}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          claimUrl: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="claimInstructions">Claim Instructions</Label>
                  <Textarea
                    id="claimInstructions"
                    name="claimInstructions"
                    value={formData.claimInstructions}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        claimInstructions: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="eligibility">Eligibility</Label>
                    <Input
                      id="eligibility"
                      name="eligibility"
                      value={formData.eligibility}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, eligibility: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="claimMethod">Claim Method</Label>
                    <Input
                      id="claimMethod"
                      name="claimMethod"
                      value={formData.claimMethod}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, claimMethod: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    name="categoryId"
                    value={formData.categoryId}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, categoryId: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Category</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="favicon">Favicon URL</Label>
                  <Input
                    id="favicon"
                    name="favicon"
                    type="url"
                    value={formData.favicon}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        favicon: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ogImageFile">OG Image Upload</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="ogImageFile"
                      name="ogImageFile"
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const inputEl = e.currentTarget as HTMLInputElement;
                        const file = inputEl.files?.[0];
                        if (!file || isOgUploading) return;
                        try {
                          setIsOgUploading(true);
                          const data = new FormData();
                          data.append("file", file);
                          data.append("slug", formData.slug || selectedBookmark?.slug || "bookmark");
                          if (selectedBookmark?.id)
                            data.append("bookmarkId", String(selectedBookmark.id));
                          const res = await fetch("/api/upload", { method: "POST", body: data });
                          const json = await res.json();
                          if (res.ok && json.url) {
                            setFormData((prev) => ({ ...prev, ogImage: json.url }));
                            toast.success("OG image uploaded and saved");
                          } else {
                            toast.error(json.error || "Upload failed");
                          }
                        } catch (err) {
                          toast.error("Upload failed");
                        } finally {
                          setIsOgUploading(false);
                          if (inputEl) inputEl.value = "";
                        }
                      }}
                      disabled={isBusy}
                    />
                    <div className="text-xs text-muted-foreground">
                      {isOgUploading ? "Uploading..." : "Only image files, max 8MB"}
                    </div>
                  </div>
                  <div className="relative overflow-hidden rounded-md border">
                    {formData.ogImage ? (
                      <button
                        type="button"
                        className="block w-full"
                        onClick={() => setIsPreviewOpen(true)}
                      >
                        <div className="aspect-[21/9] w-full">
                          <img src={formData.ogImage} alt="OG preview" className="h-full w-full object-cover" />
                        </div>
                      </button>
                    ) : (
                      <div className="flex h-32 w-full items-center justify-center bg-muted text-sm text-muted-foreground">No image uploaded</div>
                    )}
                    {isOgUploading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    )}
                  </div>
                  <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                    <DialogContent className="max-w-4xl">
                      <div className="aspect-[21/9] w-full">
                        {formData.ogImage ? (
                          <img src={formData.ogImage} alt="OG full preview" className="h-full w-full object-contain" />
                        ) : null}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isFavorite"
                      name="isFavorite"
                      checked={formData.isFavorite}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          isFavorite: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor="isFavorite">Favorite</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isArchived"
                      name="isArchived"
                      checked={formData.isArchived}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          isArchived: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor="isArchived">Archived</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isStudentOnly"
                      name="isStudentOnly"
                      checked={formData.isStudentOnly}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          isStudentOnly: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor="isStudentOnly">Student Only</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="institutionVerificationRequired"
                      name="institutionVerificationRequired"
                      checked={formData.institutionVerificationRequired}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          institutionVerificationRequired: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor="institutionVerificationRequired">Institution Verification Required</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isCompletelyFree"
                      name="isCompletelyFree"
                      checked={formData.isCompletelyFree}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          isCompletelyFree: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor="isCompletelyFree">Completely Free</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="verificationDocsRequired"
                      name="verificationDocsRequired"
                      checked={formData.verificationDocsRequired}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          verificationDocsRequired: checked as boolean,
                        }))
                      }
                    />
                    <Label htmlFor="verificationDocsRequired">Verification Docs Required</Label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="benefits">What Students Get</Label>
                    <Textarea
                      id="benefits"
                      name="benefits"
                      value={formData.benefits}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, benefits: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="region">Country/Region</Label>
                    <Input
                      id="region"
                      name="region"
                      value={formData.region}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, region: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiryInfo">Expiry / Renewal Info</Label>
                    <Input
                      id="expiryInfo"
                      name="expiryInfo"
                      value={formData.expiryInfo}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, expiryInfo: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ownerOrg">Resource Owner (Org)</Label>
                    <Input
                      id="ownerOrg"
                      name="ownerOrg"
                      value={formData.ownerOrg}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, ownerOrg: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Contact Email</Label>
                    <Input
                      id="contactEmail"
                      name="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, contactEmail: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Input
                      id="status"
                      name="status"
                      placeholder="Verified / Pending / Deprecated"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, status: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="tags">Tags</Label>
                    <Input
                      id="tags"
                      name="tags"
                      placeholder="Comma-separated (e.g., developer, coding)"
                      value={formData.tags}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, tags: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

          </form>
            <div className="sticky bottom-0 z-10 border-t bg-background/95 backdrop-blur p-4">
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
              <Button type="submit" form="bookmarkForm" disabled={isSaving || isOgUploading}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Sheet open={isBulkSheetOpen} onOpenChange={setIsBulkSheetOpen}>
        <SheetContent className="w-full sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>Bulk Upload Resources</SheetTitle>
            <SheetDescription>
              Upload a CSV with columns: Resource Name, Category, Description, Eligibility, Claim Method, Claim URL, Institution Verification Required?, Is It Completely Free?, What Students Get, Country/Region, Tags, Expiry / Renewal Info, Resource Owner (Org), Contact Email (If Any), Verification Docs Required?, Status, Notes.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleBulkUpload} className="mt-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Upload CSV File</Label>
                <Input
                  id="file"
                  name="file"
                  type="file"
                  accept=".csv,text/csv"
                  required
                  disabled={isUploading}
                />
                <p className="text-sm text-muted-foreground">
                  The first row must contain the header. Values may be quoted and can include commas.
                </p>
              </div>

              {isUploading && (
                <div className="space-y-2 rounded-md bg-muted p-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm font-medium">Processing resources...</span>
                  </div>
                  {bulkUploadState?.progress && (
                    <div className="text-sm text-muted-foreground">
                      Processing {bulkUploadState.progress.current} of{" "}
                      {bulkUploadState.progress.total} URLs
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">
                    This may take a while. Please keep this window open.
                  </p>
                </div>
              )}
            </div>

            <SheetFooter>
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
                <SheetClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isUploading}
                  >
                    Cancel
                  </Button>
                </SheetClose>
                <Button type="submit" disabled={isUploading}>
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Upload and Process"
                  )}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
