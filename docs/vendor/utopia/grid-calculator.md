<!-- Source: https://utopia.fyi/grid/calculator -->
<!-- Fetched: 2026-12-01 -->

[](/)

  * [Type](/type/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Space](/space/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Grid](/grid/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Clamp](/clamp/calculator?a=360,1240)
  * [Blog](/blog)
  * [Showcase](/showcase)
  * [Merch](http://utopiafyi.teemill.com/)



# Fluid Grid Calculator

Calculate font sizes at these viewport widths:

Add  Update table 

Min viewport

Width 

Font size 

Type scale 1.067  1.125  1.2  1.25  1.333  1.414  1.5  1.618  1.667  1.778  1.875  2  Custom Minor Third

Max viewport

Width 

Font size 

Type scale 1.067  1.125  1.2  1.25  1.333  1.414  1.5  1.618  1.667  1.778  1.875  2  Custom Major Third

The grid calculator uses responsive tokens from your [space palette](/space/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12) to construct a series of gutters and columns for your designs to live within. Rather than creating different grids for a number of breakpoints, think of this as one grid which can be viewed from any perspective. If you’re not sure where to start, [this blog post](/blog/designing-a-utopian-layout-grid) might help.

## Gutter width

Increase the size **s** Decrease the size

**@min**

18px

Increase the size **l** Decrease the size

**@max**

40px

## Column max width

Increase the size **xl** Decrease the size

60px

Number of columns

## CSS Generator

Your 12 columns complete the calculation to generate your maximum container width. But creating a fully coded grid system requires the nuance and context that only you have.

This generated CSS is therefore intentionally minimal to provide the foundations to help you build your custom grid, without imposing a particular column-based approach on you.

[Donnie D’Amato](https://gridless.design/) and [Brad Frost](https://bradfrost.com/blog/post/layout-grid-in-design-systems/) have both discussed working with grids at length; their posts are well worth your time.
    
    
    /* @link https://utopia.fyi/grid/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s;=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g;=s,l,xl,12 */
    
    :root {
      --grid-max-width: 77.50rem;
      --grid-gutter: var(--space-s-l, clamp(1.125rem, 0.5625rem + 2.5vw, 2.5rem));
      --grid-columns: 12;
    }
    
    .u-container {
      max-width: var(--grid-max-width);
      padding-inline: var(--grid-gutter);
      margin-inline: auto;
    }
    
    .u-grid {
      display: grid;
      gap: var(--grid-gutter);
    }

Created by [James Gilyead](https://www.hustlersquad.net/) & [Trys Mudford](https://www.trysmudford.com)

Supported by

[Clearleft ](https://clearleft.com)
