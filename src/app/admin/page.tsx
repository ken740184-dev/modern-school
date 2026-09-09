'use client';

import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminPages } from '@/components/admin/admin-pages';
import { AdminFooter } from '@/components/admin/admin-footer';
import { AdminHomepage } from '@/components/admin/admin-homepage';
import { AdminDepartments } from '@/components/admin/admin-departments';
import { AdminActivities } from '@/components/admin/admin-activities';
import { AdminGlimpses } from '@/components/admin/admin-glimpses';
import { AdminGlimpsesBlocks } from '@/components/admin/admin-glimpses-blocks';
import { AdminEvents } from '@/components/admin/admin-events';
import { AdminTeam } from '@/components/admin/admin-team';
import { AdminFaculty } from '@/components/admin/admin-faculty';
import { AdminTheme } from '@/components/admin/admin-theme';
import { AdminUserManagement } from '@/components/admin/admin-user-management';
import { AdminNotices } from '@/components/admin/admin-notices';
import { AdminBlog } from '@/components/admin/admin-blog';
import { AdminAchievements } from '@/components/admin/admin-achievements';
import { AdminCourses } from '@/components/admin/admin-courses';
import { LayoutGrid, Milestone, Home, Building2, ToyBrick, ImageIcon, Calendar, UserSquare, Users, Palette, Bell, BookOpen, Trophy, GraduationCap } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
  const router = useRouter();

  const handleGlimpsesUpdate = () => {
    // A simple way to trigger a re-fetch on the Glimpses page is to refresh.
    // This is useful if the public page uses static generation.
    router.refresh();
  };

  return (
    <div className="container mx-auto px-4 py-12 md:px-6">
       <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-headline text-4xl font-bold tracking-tight md:text-5xl">
              Admin Dashboard
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
              Manage your website content, users, and settings here.
          </p>
        </div>
       </div>
      
      <Tabs defaultValue="homepage" className="w-full">
        <div className="w-full overflow-x-auto pb-1">
          <TabsList className="flex w-max min-w-full h-auto gap-1 p-1">
          <TabsTrigger value="homepage">
            <Home className="mr-2 h-4 w-4" />
            Homepage
          </TabsTrigger>
          <TabsTrigger value="pages">
            <LayoutGrid className="mr-2 h-4 w-4" />
            Pages
          </TabsTrigger>
           <TabsTrigger value="faculty">
            <UserSquare className="mr-2 h-4 w-4" />
            Faculty
          </TabsTrigger>
          <TabsTrigger value="departments">
            <Building2 className="mr-2 h-4 w-4" />
            Departments
          </TabsTrigger>
          <TabsTrigger value="activities">
            <ToyBrick className="mr-2 h-4 w-4" />
            Activities
          </TabsTrigger>
           <TabsTrigger value="events">
            <Calendar className="mr-2 h-4 w-4" />
            Events
          </TabsTrigger>
           <TabsTrigger value="glimpses">
            <ImageIcon className="mr-2 h-4 w-4" />
            Glimpses
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="mr-2 h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="theme">
            <Palette className="mr-2 h-4 w-4" />
            Theme
          </TabsTrigger>
          <TabsTrigger value="footer">
            <Milestone className="mr-2 h-4 w-4" />
            Footer
          </TabsTrigger>
          <TabsTrigger value="notices">
            <Bell className="mr-2 h-4 w-4" />
            Notices
          </TabsTrigger>
          <TabsTrigger value="blog">
            <BookOpen className="mr-2 h-4 w-4" />
            Blog
          </TabsTrigger>
          <TabsTrigger value="achievements">
            <Trophy className="mr-2 h-4 w-4" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="courses">
            <GraduationCap className="mr-2 h-4 w-4" />
            Courses
          </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="homepage">
            <Card>
                <CardHeader>
                    <CardTitle>Homepage Content</CardTitle>
                    <CardDescription>
                        Add, remove, and reorder the content blocks for your homepage.
                    </CardDescription>
                </CardHeader>
                <AdminHomepage />
            </Card>
        </TabsContent>
        <TabsContent value="pages">
            <Card>
                <CardHeader>
                    <CardTitle>Website Pages</CardTitle>
                    <CardDescription>
                        Drag and drop to reorder pages in the navigation. Click the edit icon to manage a page's content blocks.
                    </CardDescription>
                </CardHeader>
                <AdminPages />
            </Card>
        </TabsContent>
         <TabsContent value="faculty">
            <Card>
                <CardHeader>
                    <CardTitle>Faculty & Team</CardTitle>
                    <CardDescription>
                       Manage all faculty and team members.
                    </CardDescription>
                </CardHeader>
                <AdminFaculty />
            </Card>
        </TabsContent>
        <TabsContent value="departments">
             <Card>
                <CardHeader>
                    <CardTitle>Academic Departments</CardTitle>
                    <CardDescription>
                        Manage the content for each academic department page.
                    </CardDescription>
                </CardHeader>
                <AdminDepartments />
            </Card>
        </TabsContent>
         <TabsContent value="activities">
             <Card>
                <CardHeader>
                    <CardTitle>College Activities</CardTitle>
                    <CardDescription>
                        Manage content for activity pages like NCC, NSS, and Sports.
                    </CardDescription>
                </CardHeader>
                <AdminActivities />
            </Card>
        </TabsContent>
         <TabsContent value="events">
             <Card>
                <CardHeader>
                    <CardTitle>Campus Events</CardTitle>
                    <CardDescription>
                        Manage all academic and extracurricular events.
                    </CardDescription>
                </CardHeader>
                <AdminEvents />
            </Card>
        </TabsContent>
         <TabsContent value="glimpses">
            <Card>
                <CardHeader>
                    <CardTitle>Glimpses Page Layout</CardTitle>
                    <CardDescription>
                        Create creative layouts with Mosaic, Bento, and Filterable Glimpses.
                    </CardDescription>
                </CardHeader>
                <AdminGlimpsesBlocks />
            </Card>
        </TabsContent>
        <TabsContent value="users">
            <Card>
                <CardHeader>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>
                        Create students, teachers, admins, and super admins from one place.
                    </CardDescription>
                </CardHeader>
                <AdminUserManagement />
            </Card>
        </TabsContent>
        <TabsContent value="theme">
            <Card>
                <CardHeader>
                    <CardTitle>Website Appearance</CardTitle>
                    <CardDescription>
                        Choose a visual theme for your website.
                    </CardDescription>
                </CardHeader>
                <AdminTheme />
            </Card>
        </TabsContent>
        <TabsContent value="footer">
            <Card>
                <CardHeader>
                    <CardTitle>Footer Content</CardTitle>
                    <CardDescription>
                        Edit the links, social media, and copyright text in your website's footer.
                    </CardDescription>
                </CardHeader>
                <AdminFooter />
            </Card>
        </TabsContent>

        <TabsContent value="notices">
          <Card>
            <CardHeader>
              <CardTitle>Notice Board</CardTitle>
              <CardDescription>Manage published notices, circulars, and announcements.</CardDescription>
            </CardHeader>
            <AdminNotices />
          </Card>
        </TabsContent>

        <TabsContent value="blog">
          <Card>
            <CardHeader>
              <CardTitle>Blog Posts</CardTitle>
              <CardDescription>Write and manage blog posts and articles.</CardDescription>
            </CardHeader>
            <AdminBlog />
          </Card>
        </TabsContent>

        <TabsContent value="achievements">
          <Card>
            <CardHeader>
              <CardTitle>Student Achievements</CardTitle>
              <CardDescription>Add and manage student awards and recognitions.</CardDescription>
            </CardHeader>
            <AdminAchievements />
          </Card>
        </TabsContent>

        <TabsContent value="courses">
          <Card>
            <CardHeader>
              <CardTitle>Courses</CardTitle>
              <CardDescription>Manage course listings, syllabi and details.</CardDescription>
            </CardHeader>
            <AdminCourses />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

