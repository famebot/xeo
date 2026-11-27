---
title: Hello world
date: 2026-11-30T13:00Z
author: Ricky de Laveaga
tags:
  - Instructions
draft: false
comments: {}
---

**Xeo** is an image and video blogging theme for Lume[^1] with support for tags
and authors. It allows you to build your own blog **in seconds**, and provides
RSS and JSON feeds for your subscribers.

<!--more-->

## Install

The **fastest and easiest** way to configure this theme is running the command:

```
npm create lume -- --theme @famebot/xeo
```

It will create a new project with Xeo configured that you can browse at
`http://localhost:3000` once you run the `serve` command.

## Edit content

Visit `http://localhost:3000/admin` to edit the blog content easily from your
browser.

If you prefer to edit the code, the `_data.yml` file in your blog root folder
contains the data to customize the site title, description, and metadata. Posts
must be saved in the `posts` folder. For example, `posts/my-first-post.md`.

[^1]: More info at [lume.land website](https://lume.land)
