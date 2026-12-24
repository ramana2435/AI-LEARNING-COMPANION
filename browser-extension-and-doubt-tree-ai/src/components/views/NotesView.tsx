'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { 
  Plus, 
  FileText, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  Save,
  X,
  BookOpen,
  Lightbulb,
  HelpCircle,
  Zap
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function NotesView() {
  const { currentTopic, addNote, updateNote, deleteNote } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    type: 'summary' as const,
  });
  const [showNewNoteForm, setShowNewNoteForm] = useState(false);

  const noteTypes = [
    { value: 'all', label: 'All Notes', icon: FileText },
    { value: 'summary', label: 'Summary', icon: BookOpen },
    { value: 'definition', label: 'Definition', icon: Lightbulb },
    { value: 'example', label: 'Example', icon: Zap },
    { value: 'question', label: 'Question', icon: HelpCircle },
    { value: 'insight', label: 'Insight', icon: Edit3 },
  ];

  const handleCreateNote = () => {
    if (!currentTopic || !newNote.title.trim() || !newNote.content.trim()) return;

    addNote(currentTopic.id, {
      title: newNote.title.trim(),
      content: newNote.content.trim(),
      type: newNote.type,
      tags: [],
    });

    setNewNote({ title: '', content: '', type: 'summary' });
    setShowNewNoteForm(false);
  };

  const handleUpdateNote = (noteId: string, updates: any) => {
    updateNote(noteId, updates);
    setEditingNote(null);
  };

  const handleDeleteNote = (noteId: string) => {
    if (confirm('Are you sure you want to delete this note?')) {
      deleteNote(noteId);
    }
  };

  const filteredNotes = currentTopic?.notes.filter(note => {
    const matchesSearch = searchQuery === '' || 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === 'all' || note.type === selectedType;
    
    return matchesSearch && matchesType;
  }) || [];

  if (!currentTopic) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <div className="text-center">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a topic to view notes</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">
            Notes for {currentTopic.name}
          </h2>
          <button
            onClick={() => setShowNewNoteForm(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Note
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {noteTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-6">
        {showNewNoteForm && (
          <div className="mb-6 glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Create New Note</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="Enter note title..."
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Type
                </label>
                <select
                  value={newNote.type}
                  onChange={(e) => setNewNote({ ...newNote, type: e.target.value as any })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {noteTypes.slice(1).map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Content (Markdown supported)
                </label>
                <textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Write your note content here..."
                  rows={8}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowNewNoteForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateNote}
                  disabled={!newNote.title.trim() || !newNote.content.trim()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Note
                </button>
              </div>
            </div>
          </div>
        )}

        {filteredNotes.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 mx-auto mb-6 text-gray-500" />
            <h3 className="text-xl font-semibold text-white mb-2">
              {searchQuery || selectedType !== 'all' ? 'No matching notes' : 'No notes yet'}
            </h3>
            <p className="text-gray-400 mb-6">
              {searchQuery || selectedType !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Create your first note to capture important insights'
              }
            </p>
            {!searchQuery && selectedType === 'all' && (
              <button
                onClick={() => setShowNewNoteForm(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create First Note
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredNotes.map((note) => {
              const TypeIcon = noteTypes.find(t => t.value === note.type)?.icon || FileText;
              
              return (
                <div key={note.id} className="glass-card p-6 group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary-500/20 rounded-lg">
                        <TypeIcon className="w-4 h-4 text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">{note.title}</h3>
                        <p className="text-sm text-gray-400 capitalize">{note.type}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingNote(note.id)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {editingNote === note.id ? (
                    <EditNoteForm
                      note={note}
                      onSave={(updates) => handleUpdateNote(note.id, updates)}
                      onCancel={() => setEditingNote(null)}
                    />
                  ) : (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {note.content}
                      </ReactMarkdown>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-500">
                    Created {new Date(note.createdAt).toLocaleDateString()}
                    {note.updatedAt !== note.createdAt && (
                      <span> • Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface EditNoteFormProps {
  note: any;
  onSave: (updates: any) => void;
  onCancel: () => void;
}

function EditNoteForm({ note, onSave, onCancel }: EditNoteFormProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [type, setType] = useState(note.type);

  const handleSave = () => {
    onSave({
      title: title.trim(),
      content: content.trim(),
      type,
    });
  };

  const noteTypes = [
    { value: 'summary', label: 'Summary' },
    { value: 'definition', label: 'Definition' },
    { value: 'example', label: 'Example' },
    { value: 'question', label: 'Question' },
    { value: 'insight', label: 'Insight' },
  ];

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
      
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        {noteTypes.map((noteType) => (
          <option key={noteType.value} value={noteType.value}>
            {noteType.label}
          </option>
        ))}
      </select>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={6}
        className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
      />

      <div className="flex items-center justify-end space-x-3">
        <button onClick={onCancel} className="btn-secondary">
          <X className="w-4 h-4 mr-2" />
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!title.trim() || !content.trim()}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </button>
      </div>
    </div>
  );
}