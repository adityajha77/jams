
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as ShadcnCalendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Event {
  id: number;
  title: string;
  description?: string;
  event_date: string; // Stored as 'YYYY-MM-DD'
  event_time: string; // Stored as 'HH:MM'
  type: string;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

const getEventColor = (type: string) => {
  switch (type) {
    case "interview":
      return "bg-primary text-primary-foreground shadow-lg";
    case "phone":
      return "bg-secondary text-secondary-foreground shadow-lg";
    case "followup":
      return "bg-purple-500 text-white shadow-lg";
    case "meeting":
      return "bg-blue-500 text-white shadow-lg";
    case "other":
      return "bg-gray-500 text-white shadow-lg";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export default function Calendar() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isAddEventDialogOpen, setIsAddEventDialogOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState<Date | undefined>(undefined);
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventType, setNewEventType] = useState("interview");

  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("events").select("*");
    if (error) {
      console.error("Error fetching events:", error);
    } else {
      setEvents(data as Event[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  // Adjust to make Monday (1) the start of the week, Sunday (0) becomes 7
  const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const handleAddEvent = async () => {
    console.log("Attempting to add event with:", {
      newEventTitle,
      newEventDate,
      newEventTime,
      newEventType,
    });
    if (newEventTitle && newEventDate && newEventTime && newEventType) {
      const formattedDate = format(newEventDate, "yyyy-MM-dd");
      const { data, error } = await supabase.from("events").insert([
        {
          title: newEventTitle,
          event_date: formattedDate,
          event_time: newEventTime,
          type: newEventType,
        },
      ]).select();

      if (error) {
        console.error("Error adding event:", error);
      } else if (data) {
        setEvents((prevEvents) => [...prevEvents, data[0]]);
        setNewEventTitle("");
        setNewEventDate(undefined);
        setNewEventTime("");
        setNewEventType("interview");
        setIsAddEventDialogOpen(false);
      }
    } else {
      console.warn("Missing event details. Title, Date, Time, or Type is empty.");
    }
  };

  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const monthName = new Date(currentYear, currentMonth).toLocaleString("default", {
    month: "long",
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Calendar</h1>
          <p className="text-muted-foreground">Manage your important events and interviews.</p>
        </div>
        <Button
          className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-6 font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:glow-teal"
          onClick={() => setIsAddEventDialogOpen(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Event
        </Button>
      </div>

      <Card className="gradient-card border-border/50 shadow-elegant">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-foreground">
              {monthName} {currentYear}
            </CardTitle>
            <div className="flex space-x-2">
              <Button variant="outline" size="icon" className="border-border/50 hover:bg-accent/50 rounded-xl" onClick={goToPreviousMonth}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" className="border-border/50 hover:bg-accent/50 rounded-xl" onClick={goToNextMonth}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {/* Days of week header */}
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}

            {/* Empty cells for start of month */}
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} className="p-2"></div>
            ))}

            {/* Calendar days */}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const dayEvents = events.filter((event) => {
                const eventDate = new Date(event.event_date);
                return (
                  eventDate.getDate() === day &&
                  eventDate.getMonth() === currentMonth &&
                  eventDate.getFullYear() === currentYear
                );
              });
              const isToday =
                day === today.getDate() &&
                currentMonth === today.getMonth() &&
                currentYear === today.getFullYear();

              return (
                <div
                  key={day}
                  className={`p-3 min-h-[100px] border border-border/30 rounded-xl hover:bg-accent/30 transition-all duration-200 ${
                    isToday ? "bg-primary/10 border-primary/50 shadow-lg" : "bg-muted/20"
                  }`}
                >
                  <div
                    className={`text-sm font-medium mb-2 ${
                      isToday ? "text-primary font-bold" : "text-foreground"
                    }`}
                  >
                    {day}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.map((event) => (
                      <div
                        key={event.id}
                        className={`text-xs p-2 rounded-lg ${getEventColor(
                          event.type
                        )} truncate cursor-pointer transition-all duration-200 hover:scale-105`}
                        title={`${event.title} at ${event.event_time}`}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Events */}
      <Card className="gradient-card border-border/50 shadow-elegant">
        <CardHeader>
          <CardTitle className="text-foreground">Upcoming Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              <div className="col-span-7 text-center text-muted-foreground">Loading events...</div>
            ) : events.length === 0 ? (
              <div className="col-span-7 text-center text-muted-foreground">No upcoming events.</div>
            ) : (
              events
                .filter((event) => new Date(event.event_date) >= new Date(today.toDateString()))
                .sort((a, b) => {
                  const dateA = new Date(a.event_date);
                  const dateB = new Date(b.event_date);
                  return dateA.getTime() - dateB.getTime();
                })
                .map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl hover:bg-accent/50 transition-all duration-200 border border-border/30 hover:border-primary/30"
                  >
                    <div className="flex items-center space-x-4">
                      <div
                        className={`w-4 h-4 rounded-full ${getEventColor(event.type)
                          .replace("text-white", "")
                          .replace("text-primary-foreground", "")
                          .replace("text-secondary-foreground", "")}`}
                      ></div>
                      <div>
                        <h4 className="font-medium text-foreground">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(event.event_date).toLocaleString("default", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}{" "}
                          at {event.event_time}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="border-border/50 hover:bg-accent/50 rounded-lg">
                      View Details
                    </Button>
                  </div>
                ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          className="w-14 h-14 rounded-2xl bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-elegant hover:shadow-2xl transition-all duration-300 hover:scale-110 glow-orange"
          size="icon"
          onClick={() => setIsAddEventDialogOpen(true)}
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      {/* Add Event Dialog */}
      <Dialog open={isAddEventDialogOpen} onOpenChange={setIsAddEventDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-background border-border rounded-xl shadow-elegant">
          <DialogHeader>
            <DialogTitle className="text-foreground">Add New Event</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Fill in the details for your new calendar event.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right text-foreground">
                Title
              </Label>
              <Input
                id="title"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                className="col-span-3 bg-muted/20 border-border/50 text-foreground"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right text-foreground">
                Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={`col-span-3 justify-start text-left font-normal bg-muted/20 border-border/50 ${
                      !newEventDate && "text-muted-foreground"
                    }`}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {newEventDate ? format(newEventDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-background border-border rounded-xl shadow-elegant">
                  <ShadcnCalendar
                    mode="single"
                    selected={newEventDate}
                    onSelect={setNewEventDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="time" className="text-right text-foreground">
                Time
              </Label>
              <Input
                id="time"
                type="time"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
                className="col-span-3 bg-muted/20 border-border/50 text-foreground"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right text-foreground">
                Type
              </Label>
              <Select value={newEventType} onValueChange={setNewEventType}>
                <SelectTrigger className="col-span-3 bg-muted/20 border-border/50 text-foreground">
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent className="bg-background border-border rounded-xl shadow-elegant">
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="phone">Phone Screen</SelectItem>
                  <SelectItem value="followup">Follow-up</SelectItem>
                  <SelectItem value="meeting">Meeting</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleAddEvent}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-4 font-medium shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Add Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
